import { about } from '../content/about';
import { site } from '../content/site';
import { Reveal } from '../components/Reveal';

export function About() {
  return (
    <div className="about">
      <Reveal className="about__portrait">
        <div className="frame" style={{ aspectRatio: '4 / 5' }}>
          {about.portrait ? (
            <img src={about.portrait} alt={site.name} />
          ) : (
            <div className="frame__placeholder" style={{ ['--tone' as string]: '#6d655a' }}>
              <span>Portrait</span>
            </div>
          )}
        </div>
      </Reveal>

      <div className="about__text">
        <p className="eyebrow">About</p>
        <h1 className="page-head__title">{site.name}</h1>
        <p className="about__lede">{about.lede}</p>
        {about.bio.map((p, i) => (
          <p key={i} className="about__para">{p}</p>
        ))}

        <h2 className="eyebrow about__sub">Education</h2>
        <dl className="cv">
          {about.education.map((e) => (
            <div key={e.degree + e.place} className="cv__row">
              <dt>{e.years}</dt>
              <dd>
                <strong>{e.degree}</strong>
                <span>{e.place}</span>
              </dd>
            </div>
          ))}
        </dl>

        <h2 className="eyebrow about__sub">Interests</h2>
        <p className="interests">{about.interests.join('  ·  ')}</p>

        <h2 className="eyebrow about__sub">Correspondence</h2>
        <p>
          <a className="link" href={`mailto:${site.email}`}>{site.email}</a>
        </p>
      </div>
    </div>
  );
}
