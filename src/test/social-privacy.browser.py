"""Live regression: prepare with one test session, verify with a second.

Run with Python and a scratch directory under /tmp/browser. Requires the
Lovable test-session helper; never uses a real user's account or records.
"""
import asyncio
import json
import sys
from pathlib import Path
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context


async def main():
    mode, folder = sys.argv[1:]
    scratch = Path(folder)
    scratch.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        connection = {}

        def capture(request):
            if '/rest/v1/' in request.url:
                connection['base'] = request.url.split('/rest/v1/')[0] + '/rest/v1/'
                connection['headers'] = {
                    key: value for key, value in request.headers.items()
                    if key in ('authorization', 'apikey')
                }

        page.on('request', capture)
        await page.goto('http://localhost:8080/paddock', wait_until='networkidle')
        assert '/paddock' in page.url, 'Test account must be signed in'
        assert connection, 'Data requests must be present'

        async def api(target_page, path, method='GET', body=None):
            result = await target_page.evaluate('''async ({base, headers, path, method, body}) => {
                const response = await fetch(base + path, {
                    method, headers: {...headers, 'Content-Type': 'application/json', Prefer: 'return=representation'},
                    ...(body === null ? {} : {body: JSON.stringify(body)})
                });
                const text = await response.text();
                return {ok: response.ok, status: response.status, data: text ? JSON.parse(text) : []};
            }''', {**connection, 'path': path, 'method': method, 'body': body})
            assert result['ok'], f'{method} {path.split("?")[0]} failed: {result["status"]}'
            return result['data']

        profiles = await api(page, 'profiles?select=id,username')
        # Identify self from the authenticated user's own settings, not a list position.
        own = await api(page, 'settings?select=user_id')
        assert len(own) == 1
        uid = own[0]['user_id']
        profile = next(p for p in profiles if p['id'] == uid)
        if mode == 'prepare':
            await context.storage_state(path=str(scratch / 'actor-session.json'))
            (scratch / 'fixture.json').write_text(json.dumps({
                'actor': uid, 'username': profile['username']
            }))
            print('Prepared isolated actor session.')
        else:
            fixture = json.loads((scratch / 'fixture.json').read_text())
            actor = fixture['actor']
            assert uid != actor, 'Observer must be a different test user'
            actor_context = await browser.new_context(storage_state=str(scratch / 'actor-session.json'))
            actor_page = await actor_context.new_page()
            await actor_page.goto('http://localhost:8080/paddock', wait_until='networkidle')
            # Actor's requests carry its own session, not the observer's.
            actor_connection = {}
            def capture_actor(request):
                if '/rest/v1/' in request.url:
                    actor_connection.update(base=request.url.split('/rest/v1/')[0] + '/rest/v1/',
                        headers={k: v for k, v in request.headers.items() if k in ('authorization', 'apikey')})
            actor_page.on('request', capture_actor)
            await actor_page.reload(wait_until='networkidle')

            async def as_actor(path, method='GET', body=None):
                original = connection.copy()
                connection.update(actor_connection)
                try:
                    return await api(actor_page, path, method, body)
                finally:
                    connection.clear()
                    connection.update(original)

            post = (await as_actor('posts', 'POST', {
                'author_id': actor, 'body': 'VYRA privacy regression fixture'
            }))[0]
            post_id = post['id']
            for table in ('likes', 'reposts'):
                await as_actor(table, 'POST', {'user_id': actor, 'post_id': post_id})

            async def foreign_visible(expected):
                for table in ('likes', 'reposts'):
                    rows = await api(page, f'{table}?post_id=eq.{post_id}&user_id=eq.{actor}')
                    assert bool(rows) == expected, f'{table}: unexpected foreign visibility'
                rows = await api(page, f'follows?follower_id=eq.{actor}&following_id=eq.{uid}')
                assert bool(rows) == expected, 'follows: unexpected foreign visibility'

            async def own_visible():
                for table in ('likes', 'reposts'):
                    rows = await api(page, f'{table}?post_id=eq.{post_id}&user_id=eq.{uid}')
                    assert len(rows) == 1, f'{table}: own interaction must remain readable'
                counts = await as_actor(f'posts?id=eq.{post_id}&select=likes_count,reposts_count')
                assert counts == [{'likes_count': 2, 'reposts_count': 2}], 'Privacy must not change aggregate counts'

            try:
                await as_actor('follows', 'POST', {'follower_id': actor, 'following_id': uid})
                await foreign_visible(True)
                await page.goto('http://localhost:8080/u/' + fixture['username'], wait_until='networkidle')
                article = page.get_by_role('article').filter(has_text='VYRA privacy regression fixture')
                async with page.expect_response(lambda r: '/rest/v1/likes' in r.url and r.request.method == 'POST') as response:
                    await article.get_by_role('button', name='Curtir', exact=True).click()
                assert (await response.value).ok
                async with page.expect_response(lambda r: '/rest/v1/reposts' in r.url and r.request.method == 'POST') as response:
                    await article.get_by_role('button', name='Republicar', exact=True).click()
                assert (await response.value).ok
                await page.reload(wait_until='networkidle')
                article = page.get_by_role('article').filter(has_text='VYRA privacy regression fixture')
                await article.get_by_role('button', name='Curtir', exact=True).wait_for()
                assert await article.get_by_role('button', name='Curtir', exact=True).get_attribute('aria-pressed') == 'true'
                assert await article.get_by_role('button', name='Republicar', exact=True).get_attribute('aria-pressed') == 'true'
                await article.screenshot(path=str(scratch / 'interactions.png'))
                await own_visible()
                print('Public interactions and saved UI states: passed.')

                await as_actor(f'profiles?id=eq.{actor}', 'PATCH', {'is_private': True})
                await foreign_visible(False)
                await own_visible()
                print('Private profile hides foreign follows, likes and reposts: passed.')
                await as_actor(f'profiles?id=eq.{actor}', 'PATCH', {'is_private': False})

                await api(page, 'blocks', 'POST', {'blocker_id': uid, 'blocked_id': actor})
                await foreign_visible(False)
                await own_visible()
                print('Blocks hide foreign follows, likes and reposts: passed.')
                await api(page, f'blocks?blocker_id=eq.{uid}&blocked_id=eq.{actor}', 'DELETE')

                await as_actor(f'posts?id=eq.{post_id}', 'PATCH', {'is_hidden': True})
                for table in ('likes', 'reposts'):
                    assert not await api(page, f'{table}?post_id=eq.{post_id}&user_id=eq.{actor}')
                await own_visible()
                print('Hidden posts hide foreign likes and reposts; own reads survive: passed.')
                await as_actor(f'posts?id=eq.{post_id}', 'PATCH', {'is_hidden': False})
                await api(page, 'follows', 'POST', {'follower_id': uid, 'following_id': actor})
                await api(page, 'blocks', 'POST', {'blocker_id': uid, 'blocked_id': actor})
                assert len(await api(page, f'follows?follower_id=eq.{uid}&following_id=eq.{actor}')) == 1
                print('Own follow remains readable while blocked: passed.')
            finally:
                await api(page, f'blocks?blocker_id=eq.{uid}&blocked_id=eq.{actor}', 'DELETE')
                await api(page, f'follows?follower_id=eq.{uid}&following_id=eq.{actor}', 'DELETE')
                await as_actor(f'follows?follower_id=eq.{actor}&following_id=eq.{uid}', 'DELETE')
                await as_actor(f'profiles?id=eq.{actor}', 'PATCH', {'is_private': False})
                await as_actor(f'posts?id=eq.{post_id}', 'DELETE')
                print('Test records cleaned up.')
        await browser.close()


asyncio.run(main())