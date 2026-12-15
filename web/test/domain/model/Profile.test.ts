import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Profile } from '../../../src/domain/model/Profile.ts';
import { TimeZone } from '../../../src/domain/model/TimeZone.ts';
import { PortfolioFixture } from '../../fixture/PortfolioFixture.ts';

/** The profile's details as the repository passes them: the record, with its time zone as the value object. */
class ProfileDetails {
    static of(overrides: Record<string, unknown> = {}): ConstructorParameters<typeof Profile>[0] {
        const record = PortfolioFixture.profile(overrides);
        return { ...record, timeZone: new TimeZone(record.timeZone.id, record.timeZone.name, record.timeZone.utcOffset) };
    }
}

describe('Profile', () => {
    it('holds who the portfolio belongs to, and the time zone Kunal works in', () => {
        const profile = new Profile(ProfileDetails.of());
        assert.equal(profile.name, 'Ada Example');
        assert.equal(profile.jobTitle, 'Platform Engineer');
        assert.equal(profile.email, 'ada@example.com');
        assert.equal(profile.github, 'https://github.com/ada');
        assert.equal(profile.linkedIn, 'https://linkedin.com/in/ada');
        assert.equal(profile.employer, 'Acme');
        assert.equal(profile.almaMater, 'Example University');
        assert.equal(profile.locality, 'Pune');
        assert.equal(profile.countryCode, 'IN');
        assert.deepEqual(profile.expertise, ['Android', 'iOS']);
        assert.deepEqual([profile.timeZone.id, profile.timeZone.name, profile.timeZone.offsetMinutes], ['Asia/Kolkata', 'Indian Standard Time', 330]);
        assert.ok(Object.isFrozen(profile) && Object.isFrozen(profile.expertise));
    });

    it('holds no employer between roles', () => {
        assert.equal(new Profile(ProfileDetails.of({ employer: null })).employer, null);
    });

    it('rejects contact details that are not addresses', () => {
        assert.throws(() => new Profile(ProfileDetails.of({ email: 'ada.example.com' })), { message: /Profile email must be an email address/ });
        assert.throws(() => new Profile(ProfileDetails.of({ github: 'http://github.com/ada' })), { message: /Profile GitHub address must be an https/ });
        assert.throws(() => new Profile(ProfileDetails.of({ linkedIn: 'linkedin.com/in/ada' })), RangeError);
    });

    it('rejects a country that is not a two-letter code', () => {
        for (const countryCode of ['in', 'IND', '', 'I']) {
            assert.throws(() => new Profile(ProfileDetails.of({ countryCode })), { message: /two-letter ISO country code/ }, countryCode);
        }
    });

    it('rejects missing, blank or repeated expertise and blank facts', () => {
        assert.throws(() => new Profile(ProfileDetails.of({ expertise: [] })), { message: 'Profile expertise must not be empty.' });
        assert.throws(() => new Profile(ProfileDetails.of({ expertise: ['Swift', 'Swift'] })), { message: 'Profile expertise repeats "Swift".' });
        for (const field of ['name', 'jobTitle', 'employer', 'almaMater', 'locality']) {
            assert.throws(() => new Profile(ProfileDetails.of({ [field]: ' ' })), RangeError, field);
        }
    });
});
