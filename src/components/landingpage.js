import React, { useState } from 'react';
import '../landing-page.css';
import { ALL, APPS, FOOD, PHONE_APPS, SPAS, SPECIALS, TRADES } from './projects';

const EMAIL = 'triplettrj@gmail.com';

function orderLink(picked) {
  const items = ALL.filter(p => picked.includes(p.no));
  const subject = items.length
    ? `I’d like something like No. ${items.map(p => p.no).join(', ')}`
    : 'I’d like a website or app';
  const list = items.map(p => `No. ${p.no}  ${p.name}`).join('\n');
  const body = `Hi Ryan,\n\n${list ? `I like these from your menu:\n${list}\n\n` : ''}My business is:\nWhat I need:\n`;
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function Dish({ item, picked, onPick, eager, className = '' }) {
  const on = picked.includes(item.no);
  const photo = (
    <>
      <span className={`photo${item.icon ? ' photo-icon' : ''}${item.end ? ' photo-end' : ''}`}>
        <img src={`./menu/${item.img}.webp`} alt="" loading={eager ? 'eager' : 'lazy'} />
      </span>
      <span className="dish-name">{item.name}</span>
    </>
  );
  return (
    <li className={`dish ${on ? 'is-on' : ''} ${className}`}>
      {item.href ? <a className="dish-link" href={item.href}>{photo}</a> : <div className="dish-link">{photo}</div>}
      <p className="dish-desc">{item.desc}</p>
      <button
        type="button"
        className="pick"
        aria-pressed={on}
        aria-label={`Number ${item.no}, ${item.name}: ${on ? 'remove from' : 'add to'} your order`}
        onClick={() => onPick(item.no)}
      >
        <span className="pick-no">{item.no}</span>
        <svg className="pick-mark" viewBox="0 0 16 16" aria-hidden="true">
          <path d={on ? 'M3 8.5l3.3 3.3L13 5' : 'M8 3v10M3 8h10'} />
        </svg>
      </button>
    </li>
  );
}

const LandingPage = () => {
  const [picked, setPicked] = useState([]);
  const pick = no =>
    setPicked(now => (now.includes(no) ? now.filter(n => n !== no) : [...now, no].sort((a, b) => a - b)));
  const dishes = (list, opts = {}) =>
    list.map(item => <Dish key={item.no} item={item} picked={picked} onPick={pick} {...opts} />);

  return (
    <div className={`menu${picked.length ? ' has-order' : ''}`}>
      <a className="skip" href="#specials">Skip to the menu</a>

      <header className="top">
        <a className="mark" href="./">Ryan Triplett</a>
        <nav aria-label="Menu sections">
          <a href="#apps">Apps</a>
          <a href="#food">Food</a>
          <a href="#spas">Spas</a>
          <a href="#trades">Trades</a>
          <a href="#ryan">About</a>
        </nav>
      </header>

      <main>
        <section className="board" id="specials">
          <ul className="wall">
            <li className="pitch">
              <h1><span>Point at one.</span> <span>I’ll make yours.</span></h1>
              <p>
                Websites and apps for small businesses. Tap a photo to try the real thing.
                Tap a number to add it to your order.
              </p>
              <a className="order-btn" href={orderLink(picked)}>Email your order</a>
            </li>
            {dishes(SPECIALS, { eager: true })}
          </ul>
        </section>

        <section className="band band-yellow" id="apps">
          <h2>Apps</h2>
          <ul className="row-3">{dishes(APPS)}</ul>
          <ul className="row-phones">{dishes(PHONE_APPS)}</ul>
        </section>

        <section className="band" id="food">
          <div className="side-head">
            <h2>Food and shops</h2>
            <p>Concept sites. I made these to show what’s possible. The businesses didn’t order them.</p>
          </div>
          <ul className="row-3">{dishes(FOOD)}</ul>
        </section>

        <section className="band band-deep" id="spas">
          <div className="side-head">
            <h2>Spas</h2>
            <p>Concept sites, with treatments, prices and booking buttons in place.</p>
          </div>
          <ul className="row-3">{dishes(SPAS)}</ul>
        </section>

        <section className="band band-yellow" id="trades">
          <div className="side-head">
            <h2>Trades and auto</h2>
            <p>Concept sites built around one job: getting the phone to ring.</p>
          </div>
          <ul className="sides">{dishes(TRADES)}</ul>
        </section>

        <section className="band about" id="ryan">
          <img src="./menu/ryan.webp" alt="Ryan Triplett giving a thumbs up" width="640" height="640" loading="lazy" />
          <div>
            <h2>I’m Ryan. I cook these up myself.</h2>
            <p>
              I design and build websites, iPhone apps and automations in Orange County, California.
              Tell me which numbers you like and what your business does, and I’ll write back.
            </p>
            <a className="order-btn" href={orderLink(picked)}>Email your order</a>
            <p className="address">{EMAIL}</p>
          </div>
        </section>
      </main>

      <footer>© 2026 Ryan Triplett</footer>

      <div className="ticket" role="status" aria-live="polite">
        {picked.length > 0 && (
          <div className="ticket-in">
            <p>
              Your order: <strong>No. {picked.join(', ')}</strong>
            </p>
            <button type="button" className="clear" onClick={() => setPicked([])}>Clear</button>
            <a className="order-btn" href={orderLink(picked)}>Email it</a>
          </div>
        )}
      </div>
    </div>
  );
};

export default LandingPage;
