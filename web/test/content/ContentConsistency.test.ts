import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { brand } from '../../src/adapters/content/record/brand.ts';
import { experience } from '../../src/adapters/content/record/experience.ts';
import { homePage } from '../../src/adapters/content/record/homePage.ts';
import { notFoundPage } from '../../src/adapters/content/record/notFoundPage.ts';
import { privacyNotice } from '../../src/adapters/content/record/privacyNotice.ts';
import { profile } from '../../src/adapters/content/record/profile.ts';
import { site } from '../../src/adapters/content/record/site.ts';
import { writingPage } from '../../src/adapters/content/record/writingPage.ts';
import { TimeZone } from '../../src/domain/model/TimeZone.ts';
import { LocalTimeFormatter } from '../../src/presentation/common/LocalTimeFormatter.ts';

/**
 * The page copy is written by hand, so it can read naturally, and checked here against the facts
 * the profile and experience records hold: change Kunal's job title, city or a company there and
 * these tests name the copy that still says the old one.
 */
describe('The page copy agrees with the profile and the experience records', () => {
    it('titles the homepage with the job title and city, as the profile states them', () => {
        assert.ok(homePage.metadata.title.includes(profile.jobTitle), homePage.metadata.title);
        assert.ok(homePage.metadata.title.endsWith(profile.locality), homePage.metadata.title);
        assert.equal(homePage.metadata.socialTitle, profile.jobTitle);
    });

    it('describes Kunal by name, job title and city, and names every company in the experience record', () => {
        const description = homePage.metadata.description;
        assert.ok(description.startsWith(`${profile.name} is a ${profile.jobTitle.toLowerCase()} in ${profile.locality}`), description);
        for (const role of experience) assert.ok(description.includes(role.company), `the description does not name ${role.company}`);
    });

    it('introduces Kunal in the hero by job title and city beside his name, which the profile gives the hero', () => {
        assert.equal(homePage.hero.role, `${profile.jobTitle}, ${profile.locality}`);
        assert.ok(!homePage.hero.lede.includes(profile.locality), 'the lede does not repeat the role line');
    });

    it('states the city, its time zone and its offset from UTC in the contact details, as the profile gives them', () => {
        const zone = new TimeZone(profile.timeZone.id, profile.timeZone.name, profile.timeZone.utcOffset);
        assert.ok(homePage.contact.meta.startsWith(profile.locality), homePage.contact.meta);
        assert.ok(homePage.contact.meta.includes(`${zone.name}, ${new LocalTimeFormatter().offset(zone)}`), homePage.contact.meta);
    });

    it('names the current employer in the profile, and none between roles', () => {
        const current = experience.find(role => role.end === null);
        assert.equal(profile.employer, current?.company ?? null);
    });

    it('shows the most recent role where the homepage shows Kunal’s latest work, saying "now" only while it is current', () => {
        const [latest] = experience;
        assert.ok(latest);
        assert.ok(homePage.hero.rank.text.includes(`at ${latest.company}`), homePage.hero.rank.text);
        assert.ok(homePage.stack.title.startsWith(`The ${latest.company} app`), homePage.stack.title);
        assert.equal(/\bnow\b/.test(homePage.stack.subtitle), latest.end === null, homePage.stack.subtitle);
    });

    it('brands the header, and describes the social card, with the profile’s name', () => {
        assert.equal(brand.name, profile.name);
        assert.equal(brand.mark, profile.name.split(/\s+/).map(word => word.charAt(0)).join(''));
        assert.ok(site.socialImageAlt.startsWith(`${profile.name}, ${profile.jobTitle.toLowerCase()}`), site.socialImageAlt);
        assert.ok(site.feedTitle.startsWith(profile.name), site.feedTitle);
    });

    it('names Kunal where the other pages describe themselves', () => {
        assert.ok(writingPage.metadata.description.startsWith(profile.name), writingPage.metadata.description);
        assert.ok(privacyNotice.description.includes(`${profile.name}’s portfolio`), privacyNotice.description);
    });

    it('leads every 404 destination and app page from the site root', () => {
        for (const link of [...notFoundPage.destinations, ...notFoundPage.apps.links]) assert.ok(link.href.startsWith('/'), link.href);
    });
});
