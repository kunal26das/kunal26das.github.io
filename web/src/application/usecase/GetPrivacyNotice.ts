import type { PrivacyNotice } from '../../domain/model/PrivacyNotice.ts';
import type { PrivacyNoticeRepository } from '../../domain/repository/PrivacyNoticeRepository.ts';

/** The website's privacy notice, as /privacy/ shows it. */
export class GetPrivacyNotice {
    private readonly notices: PrivacyNoticeRepository;

    constructor(notices: PrivacyNoticeRepository) {
        this.notices = notices;
    }

    execute(): PrivacyNotice {
        return this.notices.notice();
    }
}
