// Add only reviewed campaign files in public/media. Empty configuration means image-only.
export interface VideoVariant { webm?: string; mp4?: string }
export interface CampaignVideo { desktop?: VideoVariant; mobile?: VideoVariant }
export const campaignVideo: CampaignVideo = {};
