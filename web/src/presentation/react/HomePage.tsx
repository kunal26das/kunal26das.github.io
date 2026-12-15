import type { CSSProperties, ReactNode } from 'react';
import type { HomeViewModel } from '../viewmodel/HomeViewModel.ts';
import type { IslandState } from '../viewmodel/state/IslandState.ts';
import { AppTile } from './AppTile.tsx';
import { ArticleTile } from './ArticleTile.tsx';
import { LinkRow } from './LinkRow.tsx';
import { ModuleGrid } from './ModuleGrid.tsx';
import { RoleBlock } from './RoleBlock.tsx';
import { SiteFooter } from './SiteFooter.tsx';
import { StackFigure } from './StackFigure.tsx';
import { ViewModelHook } from './ViewModelHook.ts';

/**
 * The homepage, written for hiring managers, as bentos of tiles whose markup is in reading order
 * (on a phone every bento is one column in that order). The legacy anchors #journey, #work and
 * #code stay on the Experience introduction, the Projects introduction and the libraries heading.
 */
export function HomePage({ viewModel, renderIsland }: {
    readonly viewModel: HomeViewModel;
    readonly renderIsland: (island: IslandState) => ReactNode;
}) {
    const state = ViewModelHook.useViewModel(viewModel);
    return (
        <>
            {renderIsland(state.header)}
            <main id="main" className="home">
                <section className="hero shell" aria-labelledby="hero-title">
                    <div className="bento hero-grid">
                        <div className="bento-tile rank-hero tone-cobalt hero-head">
                            <p className="hero-id"><strong>{state.hero.name}</strong>{' '}<span>{state.hero.role}</span></p>
                            <h1 id="hero-title" className="hero-title">{state.hero.title}</h1>
                            <p className="lede">{state.hero.lede}</p>
                            <div className="button-row">
                                <a className="button" href={state.hero.resume.href}>{state.hero.resume.label}</a>
                                <a className="button secondary" href={state.hero.email.href}>{state.hero.email.label}</a>
                                <p className="link-row">
                                    {state.profiles.map(link => <a key={link.href} href={link.href} rel="me">{link.label}</a>)}
                                </p>
                            </div>
                        </div>
                        <div className="bento-tile tone-cobalt-deep stat beside hero-one">
                            <p className="num" style={{ '--fit': state.hero.rank.fit } as CSSProperties}>{state.hero.rank.value}</p>
                            <p className="stat-text">{state.hero.rank.text}</p>
                        </div>
                        {renderIsland(state.hero.city)}
                        <StackFigure stack={state.stack} />
                    </div>
                </section>

                <section className="home-section shell" id="experience" aria-labelledby="experience-title">
                    <div className="section-head" id="journey">
                        <h2 id="experience-title">{state.experience.title}</h2>
                        <div className="section-intro">
                            <p>{state.experience.intro}</p>
                            <p className="module-legend">
                                <ModuleGrid grid={state.experience.legendGrid} />
                                <span>{state.experience.legend}</span>
                            </p>
                        </div>
                    </div>
                    <ol className="roles">
                        {state.roles.map(role => <RoleBlock key={role.id} role={role} />)}
                    </ol>
                    <p className="section-more"><a href={state.experience.more.href}>{state.experience.more.label}</a></p>
                </section>

                <section className="home-section shell" id="projects" aria-labelledby="projects-title">
                    <div className="section-head" id="work">
                        <h2 id="projects-title">{state.projects.title}</h2>
                        <div className="section-intro"><p>{state.projects.intro}</p></div>
                    </div>
                    <h3 className="group-title">{state.projects.appsTitle}</h3>
                    <ul className="bento apps">
                        {state.apps.map(app => <AppTile key={app.name} app={app} />)}
                    </ul>
                    <h3 className="group-title" id="code">{state.projects.experimentsTitle}</h3>
                    <ul className="bento experiments">
                        {state.experiments.map(item => (
                            <li className={item.className} key={item.name}>
                                <h4>{item.name}</h4>
                                <p className="tile-text">{item.description}</p>
                                <LinkRow links={item.links} />
                            </li>
                        ))}
                        <li className="bento-tile tone-navy experiment github-tile">
                            <h4>{state.projects.github.title}</h4>
                            <p className="link-row"><a href={state.projects.github.link.href} rel="me">{state.projects.github.link.label}</a></p>
                        </li>
                    </ul>
                </section>

                <section className="home-section shell" id="writing" aria-labelledby="writing-title">
                    <div className="section-head">
                        <h2 id="writing-title">{state.writing.title}</h2>
                        <div className="section-intro"><p>{state.writing.intro}</p></div>
                    </div>
                    <ol className="bento articles">
                        {state.articles.map(article => <ArticleTile key={article.slug} article={article} outline={state.writing.outline} />)}
                    </ol>
                    <p className="section-more"><a href={state.writing.all.href}>{state.writing.all.label}</a> <a href={state.writing.feed.href}>{state.writing.feed.label}</a></p>
                </section>

                <section className="home-section shell" id="about" aria-labelledby="about-title">
                    <div className="section-head">
                        <h2 id="about-title">{state.about.title}</h2>
                    </div>
                    <div className="bento about-grid">
                        <div className="bento-tile rank-hero about-tile">
                            <p className="about-lead">{state.about.lead}</p>
                            <p className="tile-text">{state.about.text}</p>
                        </div>
                        <div className="bento-tile education-tile">
                            <h3 className="stat-label">{state.about.educationTitle}</h3>
                            <p className="education-degree">{state.about.degree}</p>
                            <p className="tile-text">{state.about.school}</p>
                        </div>
                        <div className="bento-tile skills-tile">
                            <h3 id="skills">{state.about.skillsTitle}</h3>
                            <dl>
                                {state.skills.map(skill => (
                                    <div key={skill.area}>
                                        <dt>{skill.area}</dt>
                                        <dd>{skill.detail}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>
                </section>

                <section className="home-section shell" id="contact" aria-labelledby="contact-title">
                    <div className="bento-tile rank-hero tone-cobalt contact-tile">
                        <h2 id="contact-title">{state.contact.title}</h2>
                        <p className="lede contact-intro">{state.contact.intro}</p>
                        <div className="button-row contact-actions">
                            <a className="button" href={state.contact.email.href}>{state.contact.email.label}</a>
                            {state.profiles.map(link => <a className="button secondary" key={link.href} href={link.href} rel="me">{link.label}</a>)}
                            <a className="button secondary" href={state.contact.resume.href}>{state.contact.resume.label}</a>
                        </div>
                        <p className="contact-meta">{state.contact.meta}</p>
                    </div>
                </section>
            </main>
            <SiteFooter state={state.footer} />
        </>
    );
}
