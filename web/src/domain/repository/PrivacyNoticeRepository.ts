import type { PrivacyNotice } from '../model/PrivacyNotice.ts';

/** Where the website's privacy notice comes from. */
export interface PrivacyNoticeRepository {
    notice(): PrivacyNotice;
}
