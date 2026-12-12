export const PROFILE_BADGES = ["developer", "administration", "official", "owner"] as const;
export type ProfileBadge = (typeof PROFILE_BADGES)[number];
export const isProfileBadge = (value: string): value is ProfileBadge => (PROFILE_BADGES as readonly string[]).includes(value);

export type Profile = {
  id: string;
  username: string;
  name: string;
  bio: string;
  avatarUrl: string | null;
  coverUrl: string | null;
  modality: string | null;
  followers: number;
  following: number;
  isPrivate: boolean;
  hue: number;
  verified: boolean;
  badges: ProfileBadge[];
};

export type PostMedia = { id: string; url: string; kind: "image" | "video"; position: number };
export type SocialPost = {
  id: string;
  author: Profile;
  text: string;
  modality: string | null;
  createdAt: string;
  likes: number;
  comments: number;
  reposts: number;
  views: number;
  media: PostMedia[];
  liked: boolean;
  saved: boolean;
  reposted: boolean;
};

export type Modality = {
  slug: string;
  name: string;
  short: string;
  topic: string;
  members: number;
  hue: number;
  logoPath: string | null;
};

export type AppNotification = {
  id: string;
  type: "liked" | "commented" | "mentioned" | "followed" | "reposted" | "messaged";
  actor: Profile | null;
  postId: string | null;
  read: boolean;
  createdAt: string;
};
