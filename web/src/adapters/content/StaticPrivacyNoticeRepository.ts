import { CalendarDate } from '../../domain/model/CalendarDate.ts';
import { NoticeSection } from '../../domain/model/NoticeSection.ts';
import { PrivacyNotice } from '../../domain/model/PrivacyNotice.ts';
import type { PrivacyNoticeRepository } from '../../domain/repository/PrivacyNoticeRepository.ts';
import type { PrivacyNoticeRecord } from './schema/PrivacyNoticeRecord.ts';

/**
 * Serves the website privacy notice from its record and its HTML body file. The notice is mapped
 * when the repository is created, so an invalid record stops the build with an error naming it.
 */
export class StaticPrivacyNoticeRepository implements PrivacyNoticeRepository {
    private readonly privacyNotice: PrivacyNotice;

    constructor(record: PrivacyNoticeRecord, body: string) {
        try {
            this.privacyNotice = new PrivacyNotice({
                title: record.title,
                pageTitle: record.pageTitle,
                subtitle: record.subtitle,
                description: record.description,
                socialDescription: record.socialDescription,
                updated: CalendarDate.parse(record.updated),
                sections: record.toc.map(([id, title]) => new NoticeSection(id, title)),
                body,
            });
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            throw new RangeError(`Privacy notice record: ${reason}`, { cause: error });
        }
    }

    notice(): PrivacyNotice {
        return this.privacyNotice;
    }
}
