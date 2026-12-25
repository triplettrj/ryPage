import React, { useEffect, useRef, useState } from 'react';
import '../landing-page.css';
import { COLORS, NIGHT, dotAt } from './night';
import { play } from './noises';
import { startScenes } from './scenes';
import birdJpg from '../home/bird.jpg';
import birdMp4 from '../home/bird.mp4';
import claudeMWebp from '../home/claude-m.webp';
import claudeWebp from '../home/claude.webp';
import dashMWebp from '../home/dash-m.webp';
import dashWebp from '../home/dash.webp';
import nightdeskJpg from '../home/nightdesk.jpg';
import nightdeskMp4 from '../home/nightdesk.mp4';
import pulsePhoneWebp from '../home/pulse-phone.webp';
import pulseWatchWebp from '../home/pulse-watch.webp';
import reelOffWebp from '../home/reel-off.webp';
import reelOnWebp from '../home/reel-on.webp';
import tvJpg from '../home/tv.jpg';
import tvMp4 from '../home/tv.mp4';
import whyWebp from '../home/why.webp';

const CURVE = 'M0 250C40 240 50 180 90 190S140 262 180 250 210 150 240 210 300 270 330 246 370 226 400 244 440 90 470 110 510 240 540 236 580 200 600 190 630 40 660 70 690 230 720 220 770 200 800 180';

function NightChart({ onHear, playing }) {
  return (
    <div className="night">
      <svg viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true"><path d={CURVE} /></svg>
      {NIGHT.map(event => (
        <button
          key={event.hour}
          type="button"
          className={playing === event ? 'on' : undefined}
          aria-label={`${event.name}, ${event.when}`}
          style={{ left: `${dotAt(event) * 100}%`, bottom: `${event.height}%`, '--w': `${34 + event.height * 1.25}px`, '--c': COLORS[event.kind] }}
          onClick={() => onHear(event)}
        />
      ))}
    </div>
  );
}

const LandingPage = () => {
  const root = useRef(null), timer = useRef(0);
  const [heard, setHeard] = useState(null);
  const [playing, setPlaying] = useState(null);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const stop = startScenes(root.current), waiting = timer;
    return () => { stop(); clearTimeout(waiting.current); };
  }, []);

  const hear = event => {
    clearTimeout(timer.current);
    setHeard(event);
    setPlaying(event.seconds ? event : null);
    timer.current = setTimeout(() => setPlaying(null), event.seconds * 1000);
    try { play(event); setBlocked(false); } catch { setBlocked(true); }
  };

  return (
    <div ref={root}>
      <header className="cover"><nav><span>ryrydev</span><a href="#email">Email</a></nav>
      <h1>I’m Ryan. I build these myself.</h1>
      <p>Websites, iPhone apps and automations. Here are six.</p>
      <ul>
      <li><a href="#morningbird">MorningBird<span>Your whole business on one page</span></a></li>
      <li><a href="#claude">Claude for small businesses<span>An inbox that’s already sorted</span></a></li>
      <li><a href="#pulseclass">PulseClass<span>Everyone’s heart rate on the gym TV</span></a></li>
      <li><a href="#reelcap">ReelCap<span>A limit on Reels and TikTok</span></a></li>
      <li><a href="#nightdesk">Nightdesk<span>Answers customers after you close</span></a></li>
      <li><a href="#nightnoises">Night Noises<span>Counts your farts</span></a></li>
      </ul></header>
      <main>
      <section id="morningbird" data-g="black">
      <div className="globe"><video src={birdMp4} poster={birdJpg} muted loop playsInline aria-label="A globe of small green lights, each one a record arriving from a business’s software" /><h2>MorningBird</h2><div className="say"><p>Your whole business on one page, every morning. It takes sales, bookings, shifts and repairs out of the software you already use and has them ready at 6:00.</p><a className="go" href="./morningbird/">See MorningBird</a></div></div>
      <picture className="dash"><source media="(max-width:760px)" srcSet={dashMWebp} width="804" height="1088" /><img src={dashWebp} width="1700" height="2029" alt="The MorningBird dashboard for four gyms, with $11,120 in sales and 77% of class places filled" /></picture></section>
      <section id="claude" data-g="white"><div className="row">
      <div className="say"><h2>Claude for small businesses</h2><p>I set Claude up with the email, calendar and files a business already has. This is a Monday at an accounting firm.</p><ul id="mon"><li data-at="0">Twelve emails came in.</li><li data-at=".2">Seven are filed.</li><li data-at=".36">Two need the owner. One of those looks like a scam.</li><li data-at=".68">Three have replies written, ready to check.</li></ul><a className="go" href="#email">Ask me for a demo</a></div>
      <picture><source media="(max-width:760px)" srcSet={claudeMWebp} width="805" height="2330" /><img src={claudeWebp} width="1700" height="2060" alt="A client inbox on the left and Claude’s work on the right: a tax letter and a suspicious bank change for the owner, then replies to check" /></picture></div></section>
      <section id="pulseclass" data-g="green"><div className="tv"><video src={tvMp4} poster={tvJpg} muted loop playsInline aria-label="The gym TV: twelve people’s heart rates changing live beside the day’s workout" /></div>
      <div className="row"><div className="say"><h2>PulseClass</h2><p>Everyone’s heart rate on the gym TV, live. Wear an Apple Watch or a chest strap, scan the code and you’re on the board.</p><a className="go" href="https://pulseclass-enyn.onrender.com/about">See PulseClass</a></div>
      <div className="pair"><div className="phone"><img src={pulsePhoneWebp} width="660" height="1435" alt="PulseClass on iPhone showing 129 beats a minute, zone 2" /></div><img className="watch" src={pulseWatchWebp} width="416" height="496" alt="PulseClass on Apple Watch: 152 beats a minute, third of twelve" /></div></div></section>
      <section id="reelcap" data-g="lilac"><div className="row">
      <div className="phone" id="cap"><img src={reelOnWebp} width="640" height="1391" alt="ReelCap on iPhone with 18 minutes and 56 seconds of Reels left" /><img className="off" src={reelOffWebp} width="640" height="1391" alt="The same screen once time is up: Reels apps are off until 7:00 PM" /><i /></div>
      <div className="say"><h2>ReelCap</h2><p>Puts limits on the apps that eat your time: TikTok, Instagram, YouTube and the rest. Set a schedule or a daily limit and it blocks them when your time is up. No account, no servers, no tracking.</p><p>Not in the App Store yet.</p><a className="go" href="./reelcap/">See ReelCap</a></div></div></section>
      <section id="nightdesk" data-g="black"><div className="row">
      <div className="say"><h2>Nightdesk</h2><p>The shop is shut and someone wants to know if the oak side table is still in stock. Juno, the AI assistant, answers from the shop’s own stock and prices, and leaves the hard ones for the team.</p><a className="go" href="./nightdesk/">See Nightdesk</a></div>
      <video src={nightdeskMp4} poster={nightdeskJpg} width="692" height="1036" muted loop playsInline aria-label="A customer asks about an oak side table at 22:41 and Juno replies in eight seconds" /></div></section>
      <section id="nightnoises" data-g="indigo"><div className="row"><div className="say"><h2>Night Noises</h2><p>Your iPhone listens while you’re asleep and counts the farts, the snoring and the sleep talk. Then it works out whether it was the beans. In private testing.</p><a className="go" href="./nightnoises/">Try a night</a></div></div>
      <NightChart onHear={hear} playing={playing} /><div className="hours"><span>11 pm</span><span>12</span><span>1 am</span><span>2</span><span>3 am</span><span>4</span><span>5 am</span><span>6</span><span>7 am</span></div>
      <div className="row after"><p className="heard" aria-live="polite" style={heard && { color: COLORS[heard.kind] }}>
      {heard ? heard.name : 'Green ones are farts.'}<span>{blocked ? 'Your browser blocked the sound. Press it again.' : heard ? heard.when : 'Press one. It makes the noise.'}</span></p><img className="why" src={whyWebp} width="664" height="676" alt="The app’s list of usual suspects: beans and lentils, strong link; dairy and greasy food, likely link" /></div></section>
      </main>
      <div className="end" id="email"><p>If you want something built, tell me what your business does and what’s eating your time. I’ll write back.</p><a className="mail" href="mailto:triplettrj@gmail.com">triplettrj@gmail.com</a><footer><span>© 2026 Ryan Triplett</span><span>The businesses, people and numbers in these screens are samples.</span></footer></div>
    </div>
  );
};

export default LandingPage;
