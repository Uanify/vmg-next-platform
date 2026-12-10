import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useVmg } from '../context/VmgContext';
import { ContactMapSection, PreFooterCta } from '../components/Layout';
import { INITIAL_RESTORATION } from '../data/vmgData';
import type { ProjectItem } from '../data/vmgData';

/* Full high-res gallery map for the 8 projects on vmgnext.com */
const FULL_PROJECT_GALLERIES: Record<string, string[]> = {
  'prj-1': [
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo01.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo02.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo03-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo04.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo05.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo06.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo07.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo08.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo09.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo10-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo11-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo12.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo13.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo14-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo15.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo16.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo17-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo18.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo19-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo20.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo21.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo22.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo23.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project1_photo24.jpeg',
  ],
  'prj-2': [
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo01.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo02-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo03-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo04-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo05-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo06-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo07-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo08.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo09-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo10-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo11-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo12-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo13-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo14-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo15.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo16-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo17-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo18-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo19.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo20-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo21-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo22-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo23-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo24-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo25.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo26-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo27-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo28-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo29-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo30-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo31-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo32-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo33-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo34-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo35-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo36-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo37-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project2_photo38-scaled.jpg',
  ],
  'prj-3': [
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo01.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo02.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo03.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo04.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo05.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo06.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo07.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo08-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo09.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo10-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo11.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo12-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo13.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo14.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo15.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo16-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo17-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo18.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo19.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo20.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo21-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo22.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo23-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo24-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo25.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo26.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo27.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo28.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo29-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo30.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo31.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo32-scaled.jpeg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project3_photo33.jpeg',
  ],
  'prj-5': [
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo01-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo02-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo03-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo04-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo05-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo06-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo07-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo08-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo09-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo10-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo11-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo12-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo13-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo14-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo15-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo16-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo17-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo18-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo19-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo20-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo21-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo22-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo23-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo24-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo25-scaled.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project5_photo26-scaled.jpg',
  ],
  'prj-7': [
    'https://vmgnext.com/wp-content/uploads/2026/08/project7_photo01.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project7_photo02.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project7_photo03.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project7_photo04.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project7_photo05.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project7_photo06.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project7_photo07.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project7_photo08.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project7_photo09.jpg',
    'https://vmgnext.com/wp-content/uploads/2026/08/project7_photo10-scaled.jpg',
  ],
};

function getShortServiceTitle(title: string) {
  if (title.toLowerCase().includes('tilt-up')) return 'Tilt-Up';
  if (title.toLowerCase().includes('slab')) return 'Slabs';
  if (title.toLowerCase().includes('cast')) return 'Cast In Place';
  if (title.toLowerCase().includes('educational')) return 'Educational Facilities';
  if (title.toLowerCase().includes('commercial')) return 'Commercial Construction';
  if (title.toLowerCase().includes('water')) return 'Water Treatment';
  return title;
}

/* ============================================================================
   1. HOME PAGE (Exact 1:1 DOM & CSS from https://vmgnext.com/)
   ============================================================================ */
export function HomePage() {
  const { settings, services, openEstimateModal } = useVmg();
  const visibleServices = services
    .filter((s) => s.visible)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const servicesSwiperRef = useRef<HTMLDivElement | null>(null);
  const mySwiperRef = useRef<HTMLDivElement | null>(null);
  const testiSwiperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const instances: any[] = [];
    let timer: any;

    const initSwipers = () => {
      if (!window.Swiper) {
        timer = setTimeout(initSwipers, 200);
        return;
      }
      if (servicesSwiperRef.current) {
        instances.push(
          new window.Swiper(servicesSwiperRef.current, {
            loop: true,
            slidesPerView: 1.2,
            spaceBetween: 30,
            speed: 3000,
            autoplay: {
              delay: 0,
              disableOnInteraction: false,
            },
            breakpoints: {
              640: { slidesPerView: 2.2, spaceBetween: 30 },
              768: { slidesPerView: 2.5, spaceBetween: 30 },
              991: { slidesPerView: 3.5, spaceBetween: 40 },
              1200: { slidesPerView: 4.5, spaceBetween: 40 },
            },
          })
        );
      }
      if (mySwiperRef.current) {
        instances.push(
          new window.Swiper(mySwiperRef.current, {
            slidesPerView: 1.2,
            spaceBetween: 30,
            loop: true,
            speed: 7000,
            autoplay: {
              delay: 0,
              disableOnInteraction: false,
            },
            breakpoints: {
              640: { slidesPerView: 1.2, spaceBetween: 30 },
              768: { slidesPerView: 1.9, spaceBetween: 30 },
              991: { slidesPerView: 2.5, spaceBetween: 30 },
              1200: { slidesPerView: 3.4, spaceBetween: 40 },
            },
          })
        );
      }
      if (testiSwiperRef.current) {
        instances.push(
          new window.Swiper(testiSwiperRef.current, {
            slidesPerView: 1.2,
            spaceBetween: 30,
            loop: true,
            speed: 7000,
            autoplay: {
              delay: 0,
              disableOnInteraction: false,
              reverseDirection: true,
            },
            breakpoints: {
              640: { slidesPerView: 1.2, spaceBetween: 30 },
              768: { slidesPerView: 1.9, spaceBetween: 30 },
              991: { slidesPerView: 2.5, spaceBetween: 30 },
              1200: { slidesPerView: 3.4, spaceBetween: 40 },
            },
          })
        );
      }
    };

    initSwipers();
    return () => {
      if (timer) clearTimeout(timer);
      instances.forEach((inst) => {
        try {
          inst.destroy(true, true);
        } catch {
          // ignore
        }
      });
    };
  }, [visibleServices.length]);

  const row1Testimonials = [
    {
      name: 'Tom Widener',
      job: 'Vice-President Wharton- Smith, Inc',
      img: 'https://vmgnext.com/wp-content/uploads/2025/06/Tom-Widener_Nov-2019_2O7B6302_sq-1-1.png',
      review:
        '“Victor consistently demonstrates an exceptional level of focus and dedication when it comes to serving his clients. You can always count on him to follow through and deliver quality work, no matter the challenge”',
    },
    {
      name: 'Brandon M Dawson',
      job: 'Chairman & CEO, Cardone Ventures',
      img: 'https://vmgnext.com/wp-content/uploads/2025/06/Avatar-3-1.png',
      review:
        '“Victor is a remarkable person! Trustworthy, dependable, dedicated and honest. I have immense respect for him as both a business leader and a human!”',
    },
    {
      name: 'Bora Erbilen',
      job: 'President, BBM Structural',
      img: 'https://vmgnext.com/wp-content/uploads/2025/06/Avatar-4.png',
      review:
        '“I recommend Victor and all of his business ventures to clients because you will get quality work at a fair price, and our communities will be better place for all the people Victor will get involved in these business teaming opportunities.”',
    },
    {
      name: 'Randy Barnhill',
      job: 'Regional Director of Field Operations, Core',
      img: 'https://vmgnext.com/wp-content/uploads/2025/07/Screenshot-2025-05-05-at-15.18.13-1.png',
      review:
        '“The Core Florida Team has had many projects with the VMG team over the years with great success, mainly to the leadership of Victor Galvan that built his businesses from the ground up with integrity and a drive to Deliver with a high level of professionalism and quality”',
    },
  ];

  const row2Testimonials = [
    {
      name: 'Luis F. Bedoya',
      job: 'Principal, BBM Structural',
      img: 'https://vmgnext.com/wp-content/uploads/2025/06/Avatar-4-1.png',
      review:
        '“I highly recommend Victor as a person and as an industry partner. Victor is the most trustworthy person that I know. You always know that he will keep his word and that he and his team will do whatever it takes to get the job done and done right.”',
    },
    {
      name: 'Sean Meder',
      job: 'Senior Vice-President, Bank OZK',
      img: 'https://vmgnext.com/wp-content/uploads/2025/06/Avatar-4-2.png',
      review:
        '“I would like to take a moment to recognize the pleasure of having collaborated with Victor Galvan over the past 5+ years. We have worked on multiple companies projects and partnerships over the past 5 years. We have had a great deal of success on a host of different projects”',
    },
    {
      name: 'James R.',
      job: 'Project Manager',
      img: 'https://vmgnext.com/wp-content/uploads/2025/06/Avatar-4-3.png',
      review:
        '“Working with VMG Next was a game changer. Their team treated our project like it was their own—from planning to execution. They delivered ahead of schedule without cutting corners, and the communication was flawless throughout. We’ve never felt more confident in a construction partner.”',
    },
    {
      name: 'Laura M.',
      job: 'Director of Facilities',
      img: 'https://vmgnext.com/wp-content/uploads/2025/07/Avatar-4.png',
      review:
        '“We chose VMG Next for their reputation in tilt-up and commercial builds, and they exceeded every expectation. Their attention to detail, drive for quality, and ability to solve problems before they became delays made a lasting impression. These are true professionals.”',
    },
  ];

  return (
    <div>
      {/* 1. EXACT VIDEO HEADER */}
      <div className="section-video-header">
        <div className="home-video home-video-desktop">
          <video autoPlay loop muted playsInline>
            <source src={settings.heroVideoDesktop} type="video/mp4" />
          </video>
        </div>
        <div className="home-video home-video-mobile">
          <video autoPlay loop muted playsInline>
            <source src={settings.heroVideoMobile} type="video/mp4" />
          </video>
        </div>
        <button
          type="button"
          className="vmg-hero-scroll-cue"
          onClick={() => {
            document.querySelector('.section-metrics')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <span>Explore VMG NeXT</span>
          <i className="fa-solid fa-chevron-down" style={{ color: '#E70000' }}></i>
        </button>
      </div>

      {/* CREDENTIAL & SAFETY TRUST BAR (B2B GC & Developer Confidence) */}
      <div className="vmg-trust-strip" aria-label="Commercial Concrete Credentials & Safety">
        <div className="custom-container">
          <div className="vmg-trust-strip-inner">
            <div className="vmg-trust-items">
              <div className="vmg-trust-item">
                <span className="vmg-trust-icon">
                  <i className="fa-solid fa-shield-halved"></i>
                </span>
                <div>
                  <div className="vmg-trust-label">Licensed, Bonded &amp; Insured</div>
                  <div className="vmg-trust-sub">Commercial Utah Coverage</div>
                </div>
              </div>
              <div className="vmg-trust-item">
                <span className="vmg-trust-icon">
                  <i className="fa-solid fa-helmet-safety"></i>
                </span>
                <div>
                  <div className="vmg-trust-label">Dedicated Safety &amp; QA</div>
                  <div className="vmg-trust-sub">Strict Field Protocols</div>
                </div>
              </div>
              <div className="vmg-trust-item">
                <span className="vmg-trust-icon">
                  <i className="fa-solid fa-building-shield"></i>
                </span>
                <div>
                  <div className="vmg-trust-label">$5.5M+ Concrete Scopes</div>
                  <div className="vmg-trust-sub">Tilt-Up · Slabs · Foundations</div>
                </div>
              </div>
              <div className="vmg-trust-item">
                <span className="vmg-trust-icon">
                  <i className="fa-solid fa-location-dot"></i>
                </span>
                <div>
                  <div className="vmg-trust-label">Wasatch Front &amp; Park City</div>
                  <div className="vmg-trust-sub">Sandy, SLC, Ogden &amp; Beyond</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openEstimateModal()}
              className="vmg-trust-cta"
            >
              <span>Prequalify / Request Bid</span>
              <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>

      {/* 2. EXACT SECTION METRICS (220+, 20, 100%) */}
      <div className="section-metrics">
        <div className="custom-container metrics-first-container">
          <div className="row">
            <div className="col-12">
              <div className="metrics-header">
                <div className="metrics-title-wrapper">
                  <div className="mission-wrapper">
                    <p className="highlights home-highlights-animate">highlights</p>
                  </div>
                  <h2 className="metrics-title home-highlights-animate-title">
                    Utah&apos;s Premier
                    <br />
                    Concrete Contractor
                  </h2>
                </div>
                <div className="btn-wrapper">
                  <Link to="/contact-us" className="global-btn-white-metrics">
                    <span className="btn-text-wrapper">
                      <span className="btn-text">Schedule a call</span>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="custom-container metrics-second-container">
          <div className="global-seperator-dark"></div>
          <div className="row pt-4 pb-4">
            <div className="col-xl-6 col-lg-7 col-md-8">
              <div className="metrics-number">220+</div>
            </div>
            <div className="col-xl-6 col-lg-5 col-md-4">
              <div className="metrics-content-wrapper">
                <div className="metrics-content-title">Projects Completed</div>
                <div className="metrics-content-para">
                  From large-scale <strong>commercial builds</strong> in{' '}
                  <strong>Salt Lake City</strong> to our expertise on structural{' '}
                  <strong>concrete slabs</strong>, our portfolio proves we deliver excellence across{' '}
                  <strong>Utah</strong>.
                </div>
              </div>
            </div>
          </div>
          <div className="global-seperator-dark"></div>
          <div className="row pt-4 pb-4">
            <div className="col-xl-6 col-lg-7 col-md-8">
              <div className="metrics-number">20</div>
            </div>
            <div className="col-xl-6 col-lg-5 col-md-4">
              <div className="metrics-content-wrapper">
                <div className="metrics-content-title">YEARS OF EXPERTISE</div>
                <div className="metrics-content-para">
                  Two decades of hands-on experience in <strong>tilt-up</strong> and{' '}
                  <strong>cast-in-place</strong> methods, delivering strategic execution and
                  structural excellence across <strong>Utah</strong>.
                </div>
              </div>
            </div>
          </div>
          <div className="global-seperator-dark"></div>
          <div className="row pt-4 pb-4">
            <div className="col-xl-6 col-lg-7 col-md-8">
              <div className="metrics-number">100%</div>
            </div>
            <div className="col-xl-6 col-lg-5 col-md-4">
              <div className="metrics-content-wrapper">
                <div className="metrics-content-title">CUSTOMER SATISFACTION</div>
                <div className="metrics-content-para">
                  Our commitment to quality on every <strong>commercial construction</strong> and{' '}
                  <strong>concrete project</strong> in <strong>Utah</strong> ensures clients are not
                  just satisfied, but genuinely impressed.
                </div>
              </div>
            </div>
          </div>
          <div className="global-seperator-dark"></div>
        </div>
      </div>

      {/* 3. EXACT SECTION BUILD MORE (About Us) */}
      <div className="section-build-more">
        <div className="container pb-6">
          <div className="row">
            <div className="col-lg-6 mobile-border-bottom">
              <div className="home-header-wrapper flex-content-end">
                <div className="home-about-wrapper">
                  <p className="home-about home-about-animate">About Us</p>
                </div>
                <h2 className="home-about-title home-about-animate-title">
                  Leading Commercial Construction: We Build Value
                </h2>
              </div>
            </div>
            <div className="col-lg-6 section-build-more-col-mobile-border-none">
              <div className="home-header-wrapper left-border flex-content-end">
                <p className="home-about-para home-about-para-animate">
                  At VMG NeXT, we are Utah&apos;s premier partner for advanced structural solutions.
                  Our expertise in <strong>commercial construction</strong>, specializing in{' '}
                  <strong>tilt-up</strong> and <strong>cast-in-place concrete</strong> for projects
                  in <strong>Salt Lake City</strong> and <strong>Park City</strong>, is backed by a
                  relentless focus on operational excellence and a culture that inspires every team
                  member to lead &amp; excel.
                </p>
                <div className="btn-wrapper">
                  <Link to="/contact-us" className="global-btn">
                    <span className="btn-text-wrapper">
                      <span className="btn-text">Let&apos;s Build together</span>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. EXACT SECTION SERVICES WITH SWIPER CAROUSEL */}
      <div className="section-services">
        <div className="custom-container">
          <div className="row">
            <div className="col-12">
              <div className="metrics-third-wrapper">
                <h2 className="metrics-title home-highlights-animate-title-2">
                  Our Specialized Construction Services in Utah
                </h2>
              </div>
            </div>
          </div>
        </div>

        <div className="swiper servicesSwiper" ref={servicesSwiperRef}>
          <div className="swiper-wrapper">
            {[...visibleServices, ...visibleServices].map((srv, idx) => (
              <div className="swiper-slide" key={`${srv.id}-${idx}`}>
                <Link to="/services">
                  <div className="home-services-box">
                    <i className="fa-solid fa-arrow-right fa-arrow-right-custom"></i>
                    <div className="arrow-background">
                      <div className="arrow-background-top"></div>
                      <div className="arrow-background-middle"></div>
                      <div className="arrow-background-bottom"></div>
                    </div>
                    <div className="service-box-content">
                      <h4 className="service-box-title">{getShortServiceTitle(srv.title)}</h4>
                      <img src={srv.previewImage} alt={srv.title} className="service-box-img" />
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="btn-wrapper" style={{ marginTop: '80px' }}>
                <Link to="/services" className="global-btn-white">
                  <span className="btn-text-wrapper">
                    <span className="btn-text-new">Browse all services</span>
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. EXACT SECTION HOME TESTIMONIALS (mySwiper + testiSwiper) */}
      <div className="section-home-testimonials">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="metrics-third-wrapper">
                <div className="mission-wrapper">
                  <p className="testi-subtitle home-testi-animate">testimonials</p>
                </div>
                <h2 className="testi-title home-testi-animate-title">
                  Trusted by Utah&apos;s Biggest Builders
                </h2>
              </div>
            </div>
          </div>
        </div>

        <div className="swiper mySwiper" ref={mySwiperRef}>
          <div className="swiper-wrapper">
            {[...row1Testimonials, ...row1Testimonials].map((item, idx) => (
              <div className="swiper-slide" key={`r1-${idx}`}>
                <div className="testimonial-card">
                  <div className="testimonial-meta">
                    <div className="col-md-2">
                      <img src={item.img} alt={item.name} className="testi-img" />
                    </div>
                    <div className="col-md-10">
                      <p className="testi-client-name">{item.name}</p>
                      <p className="testi-client-job">{item.job}</p>
                    </div>
                  </div>
                  <p className="testi-review">{item.review}</p>
                  <img
                    src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4126@2x.png"
                    alt="Rating stars"
                    className="testi-stars"
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="swiper-pagination"></div>
        </div>

        <div className="swiper testiSwiper" ref={testiSwiperRef}>
          <div className="swiper-wrapper">
            {[...row2Testimonials, ...row2Testimonials].map((item, idx) => (
              <div className="swiper-slide" key={`r2-${idx}`}>
                <div className="testimonial-card">
                  <div className="testimonial-meta">
                    <div className="col-md-2">
                      <img src={item.img} alt={item.name} className="testi-img" />
                    </div>
                    <div className="col-md-10">
                      <p className="testi-client-name">{item.name}</p>
                      <p className="testi-client-job">{item.job}</p>
                    </div>
                  </div>
                  <p className="testi-review">{item.review}</p>
                  <img
                    src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4126@2x.png"
                    alt="Rating stars"
                    className="testi-stars"
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="swiper-pagination"></div>
        </div>
      </div>

      {/* 6. EXACT PREFOOTER CTA & LEAFLET MAP */}
      <PreFooterCta />
      <ContactMapSection />
    </div>
  );
}

/* ============================================================================
   2. SERVICES PAGE (Exact 1:1 DOM & CSS from https://vmgnext.com/services/)
   ============================================================================ */
export function ServicesPage() {
  const { services, openEstimateModal } = useVmg();
  const visibleServices = services
    .filter((s) => s.visible)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const trustTitleText =
    'From commercial construction in Salt Lake City to custom projects in Park City, we are passionate about building the future of Utah.';
  const [visibleLetters, setVisibleLetters] = useState(0);
  const trustTitleRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    let started = false;
    let interval: any;
    const el = trustTitleRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started) {
          started = true;
          let count = 0;
          interval = setInterval(() => {
            count += 2;
            setVisibleLetters(count);
            if (count >= trustTitleText.length) {
              clearInterval(interval);
            }
          }, 30);
          obs.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    obs.observe(el);
    return () => {
      obs.disconnect();
      if (interval) clearInterval(interval);
    };
  }, [trustTitleText.length]);

  return (
    <div>
      {/* 1. SERVICES HERO VIDEO */}
      <div className="services-hero-video-wrapper" aria-hidden="true">
        <video className="services-hero-video-desktop" autoPlay loop muted playsInline>
          <source
            src="https://vmgnext.com/wp-content/uploads/2026/07/Services-1920X640.mp4"
            type="video/mp4"
          />
        </video>
        <video className="services-hero-video-mobile" autoPlay loop muted playsInline>
          <source
            src="https://vmgnext.com/wp-content/uploads/2026/07/Services-440X400.mp4"
            type="video/mp4"
          />
        </video>
      </div>

      {/* 2. SOCIAL TRUST BANNER WITH TYPING LETTER ANIMATION */}
      <div className="section-social-trust">
        <div className="container">
          <div className="row first-row-social-trust">
            <div className="col-xl-4">
              <div className="review-container">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4126@2x.png"
                  alt="Five-star review for VMG NeXT construction services in Utah"
                  className="photo-review"
                />
                <span className="services-review-title">220+ Satisfied Customers</span>
              </div>
            </div>
            <div className="col-xl-8">
              <div className="social-trust-content-wrapper">
                <h2 className="social-trust-title" ref={trustTitleRef}>
                  {trustTitleText.split('').map((char, idx) => (
                    <span
                      key={idx}
                      className={`letter ${idx < visibleLetters ? 'letter-visible' : ''}`}
                    >
                      {char}
                    </span>
                  ))}
                </h2>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. REDESIGNED ARCHITECTURAL SERVICES BENTO CARDS (Same Audited Services List) */}
      <div className="section-services-main-content vmg-srv-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 col-12">
              <div className="home-about-wrapper">
                <p className="home-about services-animate">OUR SERVICES</p>
              </div>
              <h2 className="home-about-title services-animate-title">
                Our Expert Construction Services in Utah
              </h2>
            </div>
          </div>

          {/* Quick-Jump Architectural Division Bar */}
          <div className="vmg-srv-jump-bar" aria-label="Services quick jump navigation">
            {visibleServices.map((srv, idx) => {
              const label =
                getShortServiceTitle(srv.title) === 'Water Treatment'
                  ? 'Water Treatment Facilities'
                  : getShortServiceTitle(srv.title);
              return (
                <button
                  key={srv.id}
                  type="button"
                  className="vmg-srv-jump-pill"
                  onClick={() =>
                    document
                      .getElementById(`srv-card-${srv.id}`)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  }
                >
                  <span className="num">{String(idx + 1).padStart(2, '0')}</span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="vmg-srv-stack">
            {visibleServices.map((srv, idx) => {
              const reversed = idx % 2 === 1;
              const isDark = idx % 2 === 1;
              const displayTitle =
                getShortServiceTitle(srv.title) === 'Water Treatment'
                  ? 'Water Treatment Facilities'
                  : getShortServiceTitle(srv.title);

              return (
                <article
                  key={srv.id}
                  id={`srv-card-${srv.id}`}
                  className={`vmg-srv-card ${reversed ? 'vmg-srv-card--reversed' : ''} ${
                    isDark ? 'vmg-srv-card--dark' : ''
                  }`}
                >
                  <div className="vmg-srv-media">
                    <div className="vmg-srv-media-overlay">
                      <span className="vmg-srv-num-badge">
                        <span className="dot"></span>
                        <span>DIVISION {String(idx + 1).padStart(2, '0')}</span>
                      </span>
                      <span className="vmg-srv-spec-pill">
                        <i className="fa-solid fa-layer-group"></i>
                        <span>{srv.bullets.length} Key Capabilities</span>
                      </span>
                    </div>
                    <img src={srv.detailImage} alt={srv.title} />
                  </div>

                  <div className="vmg-srv-body">
                    <div>
                      <span className="vmg-srv-eyebrow">
                        SCOPE {String(idx + 1).padStart(2, '0')} // VMG NEXT STRUCTURAL
                      </span>
                      <h3 className="vmg-srv-title">{displayTitle}</h3>
                      <p className="vmg-srv-desc">{srv.fullDesc}</p>
                    </div>

                    <div className="vmg-srv-bullets-grid">
                      {srv.bullets.map((bullet, bIdx) => (
                        <div className="vmg-srv-bullet-tile" key={bIdx}>
                          <span className="vmg-srv-bullet-check">
                            <i className="fa-solid fa-check"></i>
                          </span>
                          <span>{bullet}</span>
                        </div>
                      ))}
                    </div>

                    <div className="vmg-srv-footer">
                      <button
                        type="button"
                        onClick={() => openEstimateModal(srv.title)}
                        className="vmg-srv-estimate-btn"
                      >
                        <span>Request Estimate for {displayTitle}</span>
                        <i className="fa-solid fa-arrow-right"></i>
                      </button>
                      <Link to="/projects" className="vmg-srv-projects-link">
                        <span>View Built Projects</span>
                        <i className="fa-solid fa-arrow-right"></i>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. PREFOOTER CTA */}
      <PreFooterCta />
    </div>
  );
}

/* ============================================================================
   3. PROJECTS PAGE (Exact 1:1 DOM & CSS from https://vmgnext.com/projects/)
   ============================================================================ */
function ProjectCardItem({
  prj,
  imgs,
  onOpenGallery,
}: {
  prj: ProjectItem;
  imgs: string[];
  onOpenGallery: (prj: ProjectItem, idx: number) => void;
}) {
  const swiperRef = useRef<HTMLDivElement | null>(null);
  const nextRef = useRef<HTMLDivElement | null>(null);
  const prevRef = useRef<HTMLDivElement | null>(null);
  const pagRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    let instance: any = null;
    let timer: any;

    const initCardSwiper = () => {
      if (!window.Swiper) {
        timer = setTimeout(initCardSwiper, 200);
        return;
      }
      if (swiperRef.current) {
        instance = new window.Swiper(swiperRef.current, {
          slidesPerView: 1,
          loop: imgs.length > 1,
          observer: true,
          observeParents: true,
          grabCursor: imgs.length > 1,
          autoplay:
            imgs.length > 1
              ? {
                  delay: 3500,
                  disableOnInteraction: false,
                }
              : false,
          pagination: {
            el: pagRef.current,
            clickable: true,
          },
          navigation: {
            nextEl: nextRef.current,
            prevEl: prevRef.current,
          },
          on: {
            slideChange: function (sw: any) {
              setActiveSlide(sw.realIndex ?? sw.activeIndex ?? 0);
            },
          },
        });
      }
    };

    initCardSwiper();
    return () => {
      if (timer) clearTimeout(timer);
      if (instance) {
        try {
          instance.destroy(true, true);
        } catch {
          // ignore
        }
      }
    };
  }, [imgs.length]);

  return (
    <div className="col-lg-6 col-12">
      <div className="project-card">
        <div className="project-card-image-box">
          <span className="project-number-badge">{prj.number}</span>
          <span className="project-market-chip">{prj.market}</span>

          <div className="swiper project-swiper" ref={swiperRef}>
            <div className="swiper-wrapper">
              {imgs.map((imgUrl, idx) => (
                <div className="swiper-slide" key={idx}>
                  <img
                    src={imgUrl}
                    alt={`${prj.name} - Photo ${idx + 1}`}
                    className="project-img"
                  />
                </div>
              ))}
            </div>
            <div className="swiper-button-next" ref={nextRef}></div>
            <div className="swiper-button-prev" ref={prevRef}></div>
            <div className="swiper-pagination" ref={pagRef}></div>
          </div>

          <button
            type="button"
            className="project-expand-gallery-btn"
            onClick={() => onOpenGallery(prj, activeSlide)}
            aria-label="Expand project gallery"
          >
            <i className="fa-solid fa-expand"></i> Gallery ({imgs.length})
          </button>
        </div>

        <div className="project-card-body">
          <div className="project-title-row">
            <h3 className="project-name">{prj.name}</h3>
            <span className="project-price-tag">{prj.priceRange}</span>
          </div>
          <div className="project-meta-chips">
            <span>
              <i className="fa-solid fa-hard-hat"></i> GC: {prj.gc}
            </span>
            <span>
              <i className="fa-solid fa-ruler-square"></i> {prj.sqft}
            </span>
          </div>
          <p className="project-description">{prj.description}</p>
        </div>
      </div>
    </div>
  );
}

export function ProjectsPage() {
  const { projects } = useVmg();
  const visibleProjects = projects
    .filter((p) => p.visible)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const [selectedMarket, setSelectedMarket] = useState<string>('ALL');
  const marketList = ['ALL', ...Array.from(new Set(visibleProjects.map((p) => p.market)))];
  const filteredProjects =
    selectedMarket === 'ALL'
      ? visibleProjects
      : visibleProjects.filter((p) => p.market === selectedMarket);

  const [lightboxProject, setLightboxProject] = useState<ProjectItem | null>(null);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  const getProjectImages = (prj: ProjectItem) => {
    const full = FULL_PROJECT_GALLERIES[prj.id];
    if (full && full.length >= prj.photos.length) return full;
    return prj.photos;
  };

  const openGalleryModal = (prj: ProjectItem, startIdx = 0) => {
    const imgs = getProjectImages(prj);
    setLightboxProject(prj);
    setLightboxImages(imgs);
    setLightboxIdx(startIdx);
    document.body.style.overflow = 'hidden';
  };

  const closeGalleryModal = () => {
    setLightboxProject(null);
    document.body.style.overflow = '';
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!lightboxProject) return;
      if (e.key === 'Escape') closeGalleryModal();
      if (e.key === 'ArrowLeft')
        setLightboxIdx((prev) => (prev - 1 + lightboxImages.length) % lightboxImages.length);
      if (e.key === 'ArrowRight')
        setLightboxIdx((prev) => (prev + 1) % lightboxImages.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxProject, lightboxImages.length]);

  return (
    <>
      <div
        id="post-664"
        className="projects-page-wrapper post-664 page type-page status-publish hentry"
        role="main"
      >
        {/* 1. HERO SECTION */}
        <section
          className="careers-hero-section projects-hero-section"
          aria-label="Projects Portfolio at VMG NeXT — Hero"
        >
          <div className="careers-hero-video-wrapper" aria-hidden="true">
            <video
              className="careers-hero-video careers-hero-video-desktop"
              autoPlay
              loop
              muted
              playsInline
            >
              <source
                src="https://vmgnext.com/wp-content/uploads/2025/10/Vmg-Next-WebsiteV4-1920X640.mp4"
                type="video/mp4"
              />
            </video>
            <video
              className="careers-hero-video careers-hero-video-mobile"
              autoPlay
              loop
              muted
              playsInline
            >
              <source
                src="https://vmgnext.com/wp-content/uploads/2025/10/Vmg-Next-V4-440X400.mp4"
                type="video/mp4"
              />
            </video>
            <div className="careers-hero-overlay"></div>
          </div>

          <div className="careers-hero-content container">
            <div className="row">
              <div className="col-lg-8 col-12">
                <nav className="careers-breadcrumb" aria-label="Breadcrumb">
                  <ol className="careers-breadcrumb-list">
                    <li>
                      <Link to="/">
                        <span>Home</span>
                      </Link>
                    </li>
                    <li className="careers-breadcrumb-sep" aria-hidden="true">
                      /
                    </li>
                    <li>
                      <span>Projects</span>
                    </li>
                  </ol>
                </nav>

                <div className="mission-wrapper careers-hero-badge-wrapper" aria-hidden="true">
                  <p className="highlights">PORTFOLIO</p>
                </div>

                <h1 className="careers-hero-title">
                  PROJECT <span className="careers-red">PORTFOLIO</span>
                </h1>

                <p className="careers-hero-subtitle">
                  Built on experience. Delivered with precision. Explore our commercial concrete
                  solutions across Utah — from tilt-up warehouses to educational, multifamily, and
                  hospitality structures.
                </p>

                <div className="careers-hero-cta">
                  <a href="#featured-projects" className="global-btn-white">
                    <span className="btn-text-wrapper">
                      <span className="btn-text">EXPLORE PROJECTS</span>
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. METRICS / HIGHLIGHTS BANNER */}
        <section className="projects-metrics-banner">
          <div className="container">
            <div className="row g-4">
              <div className="col-md-3 col-6">
                <div className="projects-metric-item">
                  <div className="projects-metric-icon">
                    <i className="fa-solid fa-city"></i>
                  </div>
                  <div className="projects-metric-text">
                    <span className="projects-metric-number">{visibleProjects.length}</span>
                    <span className="projects-metric-label">FEATURED PROJECTS</span>
                  </div>
                </div>
              </div>
              <div className="col-md-3 col-6">
                <div className="projects-metric-item">
                  <div className="projects-metric-icon">
                    <i className="fa-solid fa-ruler-combined"></i>
                  </div>
                  <div className="projects-metric-text">
                    <span className="projects-metric-number">1,322 - 277K</span>
                    <span className="projects-metric-label">SF PROJECT SIZES</span>
                  </div>
                </div>
              </div>
              <div className="col-md-3 col-6">
                <div className="projects-metric-item">
                  <div className="projects-metric-icon">
                    <i className="fa-solid fa-helmet-safety"></i>
                  </div>
                  <div className="projects-metric-text">
                    <span className="projects-metric-number">$30K - $5.5M</span>
                    <span className="projects-metric-label">CONCRETE SCOPES</span>
                  </div>
                </div>
              </div>
              <div className="col-md-3 col-6">
                <div className="projects-metric-item">
                  <div className="projects-metric-icon">
                    <i className="fa-solid fa-chart-line"></i>
                  </div>
                  <div className="projects-metric-text">
                    <span className="projects-metric-number">MULTIPLE</span>
                    <span className="projects-metric-label">MARKETS SERVED</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. FEATURED PROJECTS GRID / CARDS (With Real Initialized Swiper Carousels) */}
        <section id="featured-projects" className="projects-grid-section">
          <div className="container">
            <div className="projects-section-header text-center">
              <div
                className="mission-wrapper style-center"
                style={{ justifyContent: 'center' }}
                aria-hidden="true"
              >
                <p className="highlights">OUR WORK</p>
              </div>
              <h2 className="projects-section-title">
                FEATURED <span className="projects-red">PROJECTS</span>
              </h2>
              <p className="projects-section-desc">
                Explore key commercial concrete projects executed with precision across Utah.
              </p>
            </div>

            <div className="vmg-proj-filter-bar" role="group" aria-label="Filter projects by sector">
              {marketList.map((mkt) => {
                const count =
                  mkt === 'ALL'
                    ? visibleProjects.length
                    : visibleProjects.filter((p) => p.market === mkt).length;
                return (
                  <button
                    key={mkt}
                    type="button"
                    onClick={() => setSelectedMarket(mkt)}
                    className={`vmg-proj-filter-btn ${selectedMarket === mkt ? 'active' : ''}`}
                  >
                    <span>{mkt === 'ALL' ? 'All Sectors' : mkt}</span>
                    <span className="vmg-proj-filter-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="row g-4">
              {filteredProjects.map((prj) => (
                <ProjectCardItem
                  key={prj.id}
                  prj={prj}
                  imgs={getProjectImages(prj)}
                  onOpenGallery={openGalleryModal}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 4. MARKETS WE SERVE (With projects-section-title--white for Dark Section Contrast) */}
        <section className="projects-markets-section">
          <div className="container">
            <div className="text-center mb-5">
              <div
                className="mission-wrapper style-center"
                style={{ justifyContent: 'center' }}
                aria-hidden="true"
              >
                <p className="highlights" style={{ borderColor: '#fff', color: '#fff' }}>
                  DIVERSE MARKETS
                </p>
              </div>
              <h2 className="projects-section-title projects-section-title--white">
                MARKETS WE <span className="projects-red">SERVE</span>
              </h2>
              <p className="projects-markets-intro">
                Proven expertise and high-performance concrete execution across key commercial
                sectors in Utah.
              </p>
            </div>

            <div className="row g-4 justify-content-center">
              <div className="col-lg-3 col-md-6 col-12">
                <div className="market-card">
                  <div className="market-icon-box">
                    <i className="fa-solid fa-graduation-cap"></i>
                  </div>
                  <h3 className="market-title">Educational Facilities</h3>
                  <p className="market-desc">
                    High-capacity school expansions, foundations, structural walls, and campus
                    concrete infrastructure.
                  </p>
                </div>
              </div>
              <div className="col-lg-3 col-md-6 col-12">
                <div className="market-card">
                  <div className="market-icon-box">
                    <i className="fa-solid fa-hotel"></i>
                  </div>
                  <h3 className="market-title">Hospitality</h3>
                  <p className="market-desc">
                    Hotels, suites, and commercial lodging facilities requiring engineered footings,
                    slabs, and exterior work.
                  </p>
                </div>
              </div>
              <div className="col-lg-3 col-md-6 col-12">
                <div className="market-card">
                  <div className="market-icon-box">
                    <i className="fa-solid fa-building-user"></i>
                  </div>
                  <h3 className="market-title">Multifamily Residential</h3>
                  <p className="market-desc">
                    Multilevel residential complexes, tall cast-in-place walls, parking garages,
                    balconies, and amenities.
                  </p>
                </div>
              </div>
              <div className="col-lg-3 col-md-6 col-12">
                <div className="market-card">
                  <div className="market-icon-box">
                    <i className="fa-solid fa-warehouse"></i>
                  </div>
                  <h3 className="market-title">Warehouse &amp; Industrial</h3>
                  <p className="market-desc">
                    Large-scale industrial buildings, tilt-up concrete panels, heavy paving, loading
                    docks, and slabs on grade.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. OUR CONCRETE CAPABILITIES */}
        <section className="projects-capabilities-section">
          <div className="container">
            <div className="text-center mb-5">
              <div
                className="mission-wrapper style-center"
                style={{ justifyContent: 'center' }}
                aria-hidden="true"
              >
                <p className="highlights">TECHNICAL EXCELLENCE</p>
              </div>
              <h2 className="projects-section-title">
                OUR CONCRETE <span className="projects-red">CAPABILITIES</span>
              </h2>
              <p className="projects-capabilities-intro">
                Comprehensive structural concrete solutions engineered to deliver durability,
                precision, and architectural excellence.
              </p>
            </div>

            <div className="row g-4">
              <div className="col-lg-4 col-md-6 col-12">
                <div className="capability-card">
                  <div className="capability-icon">
                    <i className="fa-solid fa-layer-group"></i>
                  </div>
                  <h3 className="capability-title">Foundations &amp; Foundation Walls</h3>
                  <p className="capability-desc">
                    Heavy structural footings, deep foundations, and reinforced cast-in-place
                    retaining and perimeter walls for any building scale.
                  </p>
                </div>
              </div>
              <div className="col-lg-4 col-md-6 col-12">
                <div className="capability-card">
                  <div className="capability-icon">
                    <i className="fa-solid fa-border-all"></i>
                  </div>
                  <h3 className="capability-title">Slabs On Grade</h3>
                  <p className="capability-desc">
                    High-flatness industrial floor slabs, reinforced slab-on-grade systems
                    engineered for heavy load-bearing requirements.
                  </p>
                </div>
              </div>
              <div className="col-lg-4 col-md-6 col-12">
                <div className="capability-card">
                  <div className="capability-icon">
                    <i className="fa-solid fa-cubes-stacked"></i>
                  </div>
                  <h3 className="capability-title">Tilt-Up Concrete</h3>
                  <p className="capability-desc">
                    Speed-efficient tilt-up wall panel construction for warehouses, commercial
                    distribution centers, and light industrial facilities.
                  </p>
                </div>
              </div>
              <div className="col-lg-4 col-md-6 col-12">
                <div className="capability-card">
                  <div className="capability-icon">
                    <i className="fa-solid fa-road"></i>
                  </div>
                  <h3 className="capability-title">Heavy Paving &amp; Flatwork</h3>
                  <p className="capability-desc">
                    Heavy-duty exterior concrete paving, waterways, aprons, sidewalks, and curb
                    &amp; gutter for commercial developments.
                  </p>
                </div>
              </div>
              <div className="col-lg-4 col-md-6 col-12">
                <div className="capability-card">
                  <div className="capability-icon">
                    <i className="fa-solid fa-truck-ramp-box"></i>
                  </div>
                  <h3 className="capability-title">Loading Docks &amp; Site Concrete</h3>
                  <p className="capability-desc">
                    Truck loading docks, dock aprons, propane pads, security bollards, and
                    specialized industrial site concrete solutions.
                  </p>
                </div>
              </div>
              <div className="col-lg-4 col-md-6 col-12">
                <div className="capability-card capability-card--highlight">
                  <div className="capability-icon">
                    <i className="fa-solid fa-shield-halved"></i>
                  </div>
                  <h3 className="capability-title">Quality &amp; Precision Execution</h3>
                  <p className="capability-desc">
                    Rigorous quality control, strict schedule adherence, and certified crews
                    ensuring every scope is delivered with precision.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FINAL CTA SECTION */}
        <PreFooterCta
          badge="PROJECTS"
          heading="Ready to Start Your Project?"
          phoneSubtext="Need an estimate or project consultation? Give Us a Call"
          formHeading="Partner with Utah's premier commercial concrete contractor. Submit your bid request below."
          showExploreLinks={true}
        />
      </div>

      {/* FULL-SCREEN LIGHTBOX GALLERY MODAL (#projectGalleryModal) */}
      {lightboxProject && (
        <div id="projectGalleryModal" className="project-gallery-modal active">
          <button
            type="button"
            className="project-modal-close-btn"
            onClick={closeGalleryModal}
            aria-label="Close Gallery"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
          <div className="project-modal-content vmg-modal-animate">
            <div className="project-modal-header">
              <h3 id="projectModalTitle" className="project-modal-title">
                {lightboxProject.name}
              </h3>
              <span id="projectModalCounter" className="project-modal-counter">
                {lightboxIdx + 1} / {lightboxImages.length}
              </span>
            </div>

            <div className="modal-swiper-wrapper-box">
              <button
                type="button"
                className="modal-nav-btn modal-nav-prev"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + lightboxImages.length) % lightboxImages.length
                  )
                }
                aria-label="Previous photo"
              >
                <i className="fa-solid fa-chevron-left"></i>
              </button>

              <div className="swiper modal-swiper">
                <div className="swiper-wrapper">
                  <div className="swiper-slide modal-slide">
                    <img
                      src={lightboxImages[lightboxIdx]}
                      alt={`${lightboxProject.name} Photo ${lightboxIdx + 1}`}
                      className="modal-project-img"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="modal-nav-btn modal-nav-next"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % lightboxImages.length)}
                aria-label="Next photo"
              >
                <i className="fa-solid fa-chevron-right"></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ============================================================================
   4. ABOUT PAGE (Exact 1:1 DOM & CSS from https://vmgnext.com/about-us/)
   ============================================================================ */
export function AboutPage() {
  const { openEstimateModal } = useVmg();

  return (
    <div>
      {/* 1. CINEMATIC ARCHITECTURAL ABOUT HERO + HIGH-IMPACT KPI CARDS */}
      <section className="vmg-about-hero">
        <img
          src="https://vmgnext.com/wp-content/uploads/2025/09/header-about-long.jpg"
          alt="About VMG NeXT - Utah's trusted commercial construction and concrete contractors"
          className="vmg-about-hero-bg"
        />
        <div className="vmg-about-hero-overlay" />

        <div className="container vmg-about-hero-content">
          <div className="vmg-about-hero-top">
            <span className="vmg-about-hero-eyebrow">ABOUT VMG NeXT CONSTRUCTION</span>
            <h1 className="vmg-about-hero-title">
              Built on Precision.<br />
              <span>Driven by Vision.</span>
            </h1>
            <p className="vmg-about-hero-sub">
              Over two decades of structural concrete mastery across Salt Lake City, Park City, and the Wasatch Front—delivering tilt-up, slabs, cast-in-place, and restoration with uncompromising safety and speed.
            </p>
            <div className="vmg-about-hero-actions">
              <button
                type="button"
                onClick={() => openEstimateModal()}
                className="vmg-btn-primary"
              >
                Schedule a Call <span>→</span>
              </button>
              <Link to="/projects" className="vmg-btn-ghost-dark">
                Explore Built Projects
              </Link>
            </div>
          </div>

          {/* HIGH-IMPACT KPI CARDS */}
          <div className="vmg-about-kpi-grid">
            <div className="vmg-about-kpi-card">
              <span className="vmg-about-kpi-num">20<span>+</span></span>
              <span className="vmg-about-kpi-lbl">Years Building Utah</span>
              <span className="vmg-about-kpi-sub">Proven commercial concrete leadership</span>
            </div>
            <div className="vmg-about-kpi-card">
              <span className="vmg-about-kpi-num">220<span>+</span></span>
              <span className="vmg-about-kpi-lbl">Completed Projects</span>
              <span className="vmg-about-kpi-sub">Industrial, civic &amp; multifamily structures</span>
            </div>
            <div className="vmg-about-kpi-card">
              <span className="vmg-about-kpi-num"><span>$</span>125M</span>
              <span className="vmg-about-kpi-lbl">3-Year Platform Vision</span>
              <span className="vmg-about-kpi-sub">Scaling commercial capacity across Utah</span>
            </div>
            <div className="vmg-about-kpi-card">
              <span className="vmg-about-kpi-num">360</span>
              <span className="vmg-about-kpi-lbl">Target Team Members</span>
              <span className="vmg-about-kpi-sub">Dedicated field &amp; preconstruction experts</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHO WE ARE + BRANDON DAWSON CARD */}
      <div className="section-about-who-we-are">
        <div className="container">
          <div className="row">
            <div className="col-xl-6">
              <div className="who-we-are-wrapper">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/07/Mask-group-1-1.png"
                  alt="The VMG NeXT team planning a commercial construction project in Utah"
                  className="who-we-are-img"
                />
                <div className="about-who-we-are-brandon-dawson-card">
                  <p className="brandon-quote">
                    “Victor is a remarkable person! Trustworthy, dependable, dedicated and honest. I
                    have immense respect for him as both a business leader and a human!”
                  </p>
                  <div className="brandon-meta-wrapper">
                    <div className="col-2">
                      <img
                        src="https://vmgnext.com/wp-content/uploads/2025/06/Avatar-3.png"
                        alt="Brandon M Dawson, Chairman & CEO of Cardone Ventures"
                        className="brandon-dawson-img"
                      />
                    </div>
                    <div className="col-10">
                      <div className="brandon-dawson-name">Brandon M Dawson</div>
                      <div className="brandon-dawson-title">Chairman &amp; CEO, Cardone Ventures</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-who-we-are">
              <div className="home-about-wrapper">
                <p className="home-about about-animate">ABOUT US</p>
              </div>
              <h2 className="home-about-title about-animate-title">Who We Are</h2>
              <p className="about-who-we-are-para about-animate-para">
                At VMG NeXT, we’re reshaping what construction means in the modern world. Based in
                Utah and led by a visionary leadership team, specialize in advanced structural
                solutions like <strong>tilt-up construction</strong>, slabs, and{' '}
                <strong>cast-in-place concrete for projects across Utah</strong>. But we’re more
                than builders, we’re a platform for growth. With every project, we bring a culture
                of leadership, discipline, and innovation that drives results for our clients and
                inspires progress in our industry.
              </p>
              <p className="about-who-we-are-para about-animate-para-2">
                Clients choose us because we deliver more than structures; we deliver confidence.
                Our team is known for its integrity, responsiveness, and precision. From the
                earliest planning stages to the final walk-through, we take pride in being a
                collaborative, transparent partner who’s as invested in your success as you are.
                Whether it’s a <strong>commercial space in Salt Lake City</strong>, a public
                facility, or a <strong>high-end home in Park City</strong>, we’re here to build
                something that lasts together.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. MISSION & VISION */}
      <div className="section-about-mission-vision">
        <div className="container">
          <div className="row">
            <div className="col-xl-4">
              <div className="mission-wrapper">
                <p className="highlights">mission &amp; vision statement</p>
              </div>
            </div>
            <div className="col-xl-8">
              <p className="about-mission-para">We’re not just building projects</p>
              <p className="vision-para">
                we’re building a company powered by leadership, scale, and a relentless commitment
                to raising the standard of construction across the West.
              </p>
            </div>
          </div>
          <div className="row">
            <div className="col-xl-6">
              <div className="our-mission-wrapper vmg-about-mission-pro">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4184.png"
                  alt="Icon representing the VMG NeXT mission"
                  className="mission-icon"
                />
                <div className="mission-meta-wrapper">
                  <h4 className="our-mission-title">Our Mission</h4>
                  <p className="our-mission-para">
                    To cultivate a culture that develops great leaders and delivers{' '}
                    <strong>massive value to our customers&apos; success.</strong>
                  </p>
                </div>
              </div>
            </div>
            <div className="col-xl-6">
              <div className="our-mission-wrapper vmg-about-mission-pro">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/06/Isolation_Mode.png"
                  alt="Icon representing the VMG NeXT vision"
                  className="mission-icon"
                />
                <div className="mission-meta-wrapper">
                  <h4 className="our-mission-title">Our Vision</h4>
                  <p className="our-mission-para">
                    To become a $125 million platform company with 360 team members in three years,
                    recognized as one of the most trusted{' '}
                    <strong>commercial and concrete construction companies</strong> in the West.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 3b. OUR JOURNEY MILESTONES */}
          <div className="vmg-about-timeline-wrap">
            <div className="vmg-about-timeline-head">
              <div>
                <span className="vmg-about-eyebrow">COMPANY EVOLUTION</span>
                <h3 className="vmg-about-timeline-title">Built on Discipline. Scaling Across Utah.</h3>
              </div>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/team" className="vmg-about-pill-btn">
                  Meet Leadership <i className="fa-solid fa-arrow-right"></i>
                </Link>
                <Link to="/projects" className="vmg-about-pill-btn vmg-about-pill-btn--red">
                  View Portfolio <i className="fa-solid fa-arrow-right"></i>
                </Link>
              </div>
            </div>
            <div className="row g-3">
              {[
                { yr: '2005', title: 'Foundation & Craft', desc: 'Started with a commitment to precision concrete work and dependable schedules across Utah.' },
                { yr: '2016', title: 'Commercial & Tilt-Up Scale', desc: 'Expanded into large-footprint warehouses, slabs-on-grade, and institutional concrete scopes.' },
                { yr: '2024', title: 'Restoration Division Launch', desc: 'Added dedicated structural repair, foundation wall rehabilitation, and pourback specialists.' },
                { yr: '2026+', title: '$125M Platform Vision', desc: 'Scaling leadership, estimating automation, and 360+ professionals across the Mountain West.' },
              ].map((m) => (
                <div className="col-lg-3 col-md-6 col-12" key={m.yr}>
                  <div className="vmg-about-milestone">
                    <span className="vmg-about-milestone-yr">{m.yr}</span>
                    <h4 className="vmg-about-milestone-title">{m.title}</h4>
                    <p className="vmg-about-milestone-desc">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. VALUES SECTION */}
      <div className="values-section">
        <div className="container">
          <div className="global-seperator"></div>

          <div className="row justify-content-center mt-5">
            <div className="col-lg-4 col-md-6 mb-4">
              <div className="vmg-point-card h-100">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/10/Frame-41160.png"
                  alt="Icon for VMG NeXT's value of Transparency"
                  className="vmg-point-icon"
                />
                <h2 className="vmg-point-title">TRANSPARENT</h2>
                <p className="vmg-point-para">
                  We move quickly with transparency toward our big goals.
                </p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 mb-4">
              <div className="vmg-point-card h-100">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/10/Frame-4160.png"
                  alt="Icon for VMG NeXT's value of Alignment"
                  className="vmg-point-icon"
                />
                <h2 className="vmg-point-title">ALIGNED</h2>
                <p className="vmg-point-para">
                  When our people grow, the company wins. We align our goals to make it happen.
                </p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 mb-4">
              <div className="vmg-point-card h-100">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/10/Cure.png"
                  alt="Icon for VMG NeXT's value of Inspiration"
                  className="vmg-point-icon"
                />
                <h2 className="vmg-point-title">INSPIRATIONAL</h2>
                <p className="vmg-point-para">
                  We work for something bigger, making our team and clients stronger.
                </p>
              </div>
            </div>
          </div>

          <div className="global-seperator my-5"></div>

          <div className="row justify-content-center">
            <div className="col-lg-4 col-md-6 mb-4">
              <div className="vmg-point-card h-100">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/09/icon4.png"
                  alt="Icon for VMG NeXT's value of Accountability"
                  className="vmg-point-icon"
                />
                <h2 className="vmg-point-title">ACCOUNTABLE</h2>
                <p className="vmg-point-para">
                  We hold ourselves accountable, knowing true growth doesn’t happen by accident.
                </p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 mb-4">
              <div className="vmg-point-card h-100">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/09/time.png"
                  alt="Icon for VMG NeXT's value of being Results Oriented"
                  className="vmg-point-icon"
                />
                <h2 className="vmg-point-title">RESULTS ORIENTED</h2>
                <p className="vmg-point-para">
                  Every service has one goal: to deliver the results our clients expect.
                </p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 mb-4">
              <div className="vmg-point-card h-100">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/10/Brain.png"
                  alt="Icon for VMG NeXT's value of Discipline"
                  className="vmg-point-icon"
                />
                <h2 className="vmg-point-title">DISCIPLINED</h2>
                <p className="vmg-point-para">
                  We do what we say we will. Discipline drives us to keep learning and growing.
                </p>
              </div>
            </div>
          </div>

          <div className="global-seperator mt-5"></div>
        </div>
      </div>

      {/* 5. WHY CHOOSE US */}
      <div className="section-why-us">
        <div className="container">
          <div className="row">
            <div className="col-xl-6 pos-rel">
              <div className="img-wrapper">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2026/08/Group-43434197.png"
                  alt="Aerial photo of a large-scale VMG NeXT commercial construction project in Utah"
                />
              </div>
              <div className="review-box">
                <p className="review-number">220+</p>
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4159.png"
                  alt="clients photo"
                />
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4126@2x.png"
                  alt="review stars"
                />
                <p className="review-para">satisfied customers</p>
              </div>
            </div>
            <div className="col-xl-6 flex-col">
              <div className="why-us-content-wrapper">
                <div className="mission-wrapper">
                  <p className="why-us home-why-us-animate">Why Choose Us</p>
                </div>
                <h2 className="why-title home-why-us-animate-title">Why VMG NeXT</h2>
                <p className="why-para home-why-us-animate-para">
                  At VMG NeXT, <strong>commercial construction</strong> is more than a process; it’s
                  a platform for innovation, leadership, and long-term impact.
                </p>
              </div>
              <div className="row row-checkboxes">
                <div className="col-md-6 p-0">
                  <div className="checkbox-wrapper home-checkbox-wrapper-animate">
                    <img
                      src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4153.png"
                      alt="check icon"
                    />
                    <p className="checkbox-para">A team that treats your project like their own</p>
                  </div>
                </div>
                <div className="col-md-6 p-0">
                  <div className="checkbox-wrapper home-checkbox-wrapper-animate-2">
                    <img
                      src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4153.png"
                      alt="check icon"
                    />
                    <p className="checkbox-para">
                      Proven systems that keep things moving smoothly
                    </p>
                  </div>
                </div>
                <div className="col-md-6 p-0">
                  <div className="checkbox-wrapper home-checkbox-wrapper-animate-3">
                    <img
                      src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4153.png"
                      alt="check icon"
                    />
                    <p className="checkbox-para">
                      Construction expertise that goes beyond the basics
                    </p>
                  </div>
                </div>
                <div className="col-md-6 p-0">
                  <div className="checkbox-wrapper home-checkbox-wrapper-animate-4">
                    <img
                      src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4153.png"
                      alt="check icon"
                    />
                    <p className="checkbox-para">Results you can measure &amp; rely on</p>
                  </div>
                </div>
                <div className="col-md-6 p-0">
                  <div className="checkbox-wrapper home-checkbox-wrapper-animate-5">
                    <img
                      src="https://vmgnext.com/wp-content/uploads/2025/06/Group-4153.png"
                      alt="check icon"
                    />
                    <p className="checkbox-para">Integrity, accountability, and follow-through</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6. PREFOOTER CTA */}
      <PreFooterCta />
    </div>
  );
}

/* ============================================================================
   5. TEAM PAGE & TEAM MEMBER DETAIL PAGE (Exact 1:1 DOM & CSS from /team/)
   ============================================================================ */
export function TeamPage() {
  const { team } = useVmg();
  const [selectedDept, setSelectedDept] = useState<string>('ALL');

  const visibleTeam = [...team]
    .filter((m) => m.visible)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const departments = ['ALL', ...Array.from(new Set(visibleTeam.map((m) => m.department)))];
  const filteredTeam =
    selectedDept === 'ALL'
      ? visibleTeam
      : visibleTeam.filter((m) => m.department === selectedDept);

  const teamSwiperRef = useRef<HTMLDivElement | null>(null);
  const prevBtnRef = useRef<HTMLDivElement | null>(null);
  const nextBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let instance: any = null;
    let timer: any;

    const initTeamSwiper = () => {
      if (!window.Swiper) {
        timer = setTimeout(initTeamSwiper, 200);
        return;
      }
      if (teamSwiperRef.current) {
        instance = new window.Swiper(teamSwiperRef.current, {
          slidesPerView: 1.2,
          spaceBetween: 20,
          loop: filteredTeam.length > 4,
          grabCursor: true,
          navigation: {
            nextEl: nextBtnRef.current,
            prevEl: prevBtnRef.current,
          },
          breakpoints: {
            640: { slidesPerView: 1.9, spaceBetween: 20 },
            991: { slidesPerView: 2.5, spaceBetween: 28 },
            1200: { slidesPerView: 3.3, spaceBetween: 22 },
            1400: { slidesPerView: 4.2, spaceBetween: 22 },
          },
        });
      }
    };

    initTeamSwiper();
    return () => {
      if (timer) clearTimeout(timer);
      if (instance) {
        try {
          instance.destroy(true, true);
        } catch {
          // ignore
        }
      }
    };
  }, [filteredTeam.length, selectedDept]);

  return (
    <div>
      {/* EXECUTIVE STUDIO TEAM CAROUSEL */}
      <div className="section-our-team" style={{ paddingBottom: '80px' }}>
        <div className="container">
          <div className="row">
            <div
              className="metrics-third-wrapper"
              style={{ paddingTop: '84px', textAlign: 'center' }}
            >
              <div className="mission-wrapper" style={{ justifyContent: 'center' }}>
                <p className="testi-subtitle about-our-team-animate">Our Team</p>
              </div>
              <h2 className="testi-title about-our-team-animate-title">
                Our Team of Construction &amp; Concrete Experts
              </h2>
            </div>
          </div>

          {/* Department Filter Bar */}
          <div className="vmg-team-toolbar">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {departments.map((dept) => {
                const count =
                  dept === 'ALL'
                    ? visibleTeam.length
                    : visibleTeam.filter((m) => m.department === dept).length;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDept(dept)}
                    className={`vmg-blog-filter-pill ${selectedDept === dept ? 'active' : ''}`}
                  >
                    <span>{dept === 'ALL' ? 'All Departments' : dept}</span>
                    <span className="vmg-blog-filter-count">{count}</span>
                  </button>
                );
              })}
            </div>
            <span
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '11.5px',
                color: '#555',
              }}
            >
              Showing <strong>{filteredTeam.length}</strong> of {visibleTeam.length} Experts
            </span>
          </div>
        </div>

        <div className="swiper teamSwiper" ref={teamSwiperRef} key={selectedDept}>
          <div className="swiper-wrapper">
            {filteredTeam.map((member) => (
              <div className="swiper-slide" key={member.id}>
                <Link to={`/team/${member.slug}`} className="vmg-team-card">
                  <span className="vmg-team-dept-pill">{member.department}</span>
                  <img
                    src={member.cardPhoto}
                    alt={`${member.name}, ${member.role} at VMG NeXT`}
                  />
                  <div className="vmg-team-card-scrim" />
                  <div className="vmg-team-card-info">
                    <h3 className="vmg-team-card-name">{member.name}</h3>
                    <p className="vmg-team-card-role">{member.role}</p>
                    <span className="vmg-team-card-cta">
                      <span>View Bio</span>
                      <i className="fa-solid fa-arrow-right"></i>
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          <div className="pagination-wrapper" style={{ marginTop: '44px' }}>
            <div className="pagination-inner-wrapper">
              <div className="swiper-button-prev" ref={prevBtnRef}></div>
              <div className="swiper-button-next" ref={nextBtnRef}></div>
            </div>
          </div>
        </div>
      </div>

      <PreFooterCta />
    </div>
  );
}

/* TEAM MEMBER BIO PAGE (Executive Studio Profile Layout) */
export function TeamMemberDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { team, openEstimateModal } = useVmg();

  const visibleTeam = team
    .filter((m) => m.visible)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const member =
    team.find((m) => m.slug === slug || `team-member-${m.slug}` === slug) ?? visibleTeam[0] ?? team[0];

  const relatedMembers = visibleTeam.filter((m) => m.id !== member.id).slice(0, 4);

  return (
    <div className="vmg-bio-page">
      {/* 1. DARK EDITORIAL PROFILE HEADER */}
      <section className="vmg-bio-hero">
        <div className="container">
          <div className="vmg-bio-breadcrumb">
            <Link to="/team" className="vmg-bio-back-link">
              <i className="fa-solid fa-arrow-left"></i>
              <span>Back to Team</span>
            </Link>
            <span className="vmg-bio-sep">/</span>
            <span className="vmg-bio-dept-pill">{member.department}</span>
          </div>

          <div className="row g-5 align-items-center mt-1">
            <div className="col-lg-5 col-12">
              <div className="vmg-bio-portrait-frame">
                <img
                  src={member.detailPhoto || member.cardPhoto}
                  alt={`${member.name} — ${member.role} at VMG NeXT`}
                  className="vmg-bio-portrait-img"
                />
                <div className="vmg-bio-portrait-badge">
                  <span className="vmg-bio-badge-dot"></span>
                  <span>{member.department}</span>
                </div>
              </div>
            </div>

            <div className="col-lg-7 col-12">
              <div className="vmg-bio-role-eyebrow">{member.role}</div>
              <h1 className="vmg-bio-name">{member.name}</h1>
              <div className="vmg-bio-crimson-rule"></div>

              <div className="vmg-bio-copy">
                <p className="vmg-bio-para vmg-bio-para--lead">{member.bioPara1}</p>
                {member.bioPara2 && <p className="vmg-bio-para">{member.bioPara2}</p>}
              </div>

              <div className="vmg-bio-highlights">
                <span className="vmg-bio-tag">
                  <i className="fa-solid fa-location-dot"></i> Utah Operations
                </span>
                <span className="vmg-bio-tag">
                  <i className="fa-solid fa-building"></i> Commercial &amp; Concrete
                </span>
                <span className="vmg-bio-tag">
                  <i className="fa-solid fa-shield-halved"></i> VMG NeXT Standard
                </span>
              </div>

              <div className="d-flex flex-wrap gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => openEstimateModal('Commercial Construction')}
                  className="vmg-quick-apply-btn"
                >
                  <i className="fa-solid fa-bolt"></i>
                  <span>Connect With VMG NeXT Desk</span>
                </button>
                <Link to="/team" className="vmg-bio-ghost-btn">
                  <span>View All Team Members</span>
                  <i className="fa-solid fa-arrow-right"></i>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MORE LEADERS & SPECIALISTS */}
      {relatedMembers.length > 0 && (
        <section className="vmg-bio-more-section">
          <div className="container">
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
              <div>
                <span className="vmg-about-eyebrow">TEAM DIRECTORY</span>
                <h2 className="vmg-bio-more-title">More VMG NeXT Leaders &amp; Specialists</h2>
              </div>
              <Link to="/team" className="vmg-about-pill-btn">
                Full Team Carousel <i className="fa-solid fa-arrow-right"></i>
              </Link>
            </div>
            <div className="row g-3">
              {relatedMembers.map((m) => (
                <div className="col-lg-3 col-md-6 col-6" key={m.id}>
                  <Link to={`/team-member-${m.slug}`} className="vmg-team-card-link">
                    <article className="vmg-team-card">
                      <img
                        className="vmg-team-card-img"
                        src={m.cardPhoto}
                        alt={`${m.name}, ${m.role} at VMG NeXT`}
                      />
                      <div className="vmg-team-card-scrim"></div>
                      <div className="vmg-team-card-badge">{m.department}</div>
                      <div className="vmg-team-card-info">
                        <div className="vmg-team-card-name">{m.name}</div>
                        <div className="vmg-team-card-role">{m.role}</div>
                      </div>
                    </article>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* ============================================================================
   6. CAREERS PAGE (Exact 1:1 DOM & CSS from https://vmgnext.com/careers/)
   ============================================================================ */
export function CareersPage() {
  const { jobs, settings } = useVmg();
  const visibleJobs = jobs.filter((j) => j.visible);

  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [jobQuery, setJobQuery] = useState<string>('');
  const [applyModalJob, setApplyModalJob] = useState<string | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [applicantExp, setApplicantExp] = useState('3–5 Years');
  const [applicantNote, setApplicantNote] = useState('');
  const [applySubmitted, setApplySubmitted] = useState(false);

  const departments = ['ALL', ...Array.from(new Set(visibleJobs.map((j) => j.department)))];
  const deptCounts: Record<string, number> = { ALL: visibleJobs.length };
  visibleJobs.forEach((j) => {
    deptCounts[j.department] = (deptCounts[j.department] || 0) + 1;
  });

  const jq = jobQuery.trim().toLowerCase();
  const filteredJobs = visibleJobs.filter((j) => {
    if (selectedDept !== 'ALL' && j.department !== selectedDept) return false;
    if (!jq) return true;
    return (
      j.title.toLowerCase().includes(jq) ||
      j.location.toLowerCase().includes(jq) ||
      j.department.toLowerCase().includes(jq) ||
      j.description.toLowerCase().includes(jq)
    );
  });

  const openQuickApply = (jobTitle: string) => {
    setApplyModalJob(jobTitle);
    setApplySubmitted(false);
  };

  const handleQuickApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !applicantEmail.trim()) return;
    setApplySubmitted(true);
  };

  const benefits = [
    {
      num: '01',
      icon: 'fa-solid fa-shield-halved',
      title: 'Health & Medical Benefits',
      desc: 'Comprehensive medical, dental, and vision coverage for you and your family. Eligible after 60 days of employment during the next open enrollment.',
    },
    {
      num: '02',
      icon: 'fa-solid fa-chart-line',
      title: 'Career Growth & Advancement',
      desc: 'Clear pathways for advancement, mentorship programs, and leadership development designed to take you further.',
    },
    {
      num: '03',
      icon: 'fa-solid fa-dollar-sign',
      title: 'Competitive Compensation',
      desc: 'Industry-leading compensation packages with performance bonuses and incentives that reward results.',
    },
    {
      num: '04',
      icon: 'fa-solid fa-users',
      title: 'Strong Team Culture',
      desc: 'A team that has your back. We celebrate wins together and grow stronger through every challenge.',
    },
    {
      num: '05',
      icon: 'fa-solid fa-graduation-cap',
      title: 'Training & Development',
      desc: 'Ongoing training, industry certifications, and education support to keep you at the top of your field in construction.',
    },
    {
      num: '06',
      icon: 'fa-solid fa-hard-hat',
      title: 'Safety & Equipment First',
      desc: 'Industry-leading safety protocols, top-tier gear, and modern equipment to ensure every team member returns home safely.',
    },
  ];

  const careerPathSteps = [
    {
      step: '01',
      role: 'Field Craft & Crew',
      tag: 'Foundation',
      desc: 'Master commercial concrete placement, tilt-up rigging, and OSHA-certified site safety.',
    },
    {
      step: '02',
      role: 'Foreman & Site Lead',
      tag: 'Execution',
      desc: 'Lead daily pours, coordinate crew schedules, and uphold tight tolerance benchmarks.',
    },
    {
      step: '03',
      role: 'PM & Lead Estimator',
      tag: 'Preconstruction',
      desc: 'Direct multi-million-dollar scopes, client budgets, and Utah GC partnerships.',
    },
    {
      step: '04',
      role: 'Division Director',
      tag: 'Leadership',
      desc: 'Shape company strategy, mentor rising leaders, and scale VMG NeXT divisions.',
    },
  ];

  return (
    <div id="post-600" className="post-600 page type-page status-publish hentry" role="main">
      {/* 1. HERO WITH BACKGROUND VIDEO */}
      <section className="careers-hero-section" aria-label="Careers at VMG NeXT — Hero">
        <div className="careers-hero-video-wrapper" aria-hidden="true">
          <video
            className="careers-hero-video careers-hero-video-desktop"
            autoPlay
            loop
            muted
            playsInline
          >
            <source
              src="https://vmgnext.com/wp-content/uploads/2025/10/Vmg-Next-WebsiteV4-1920X640.mp4"
              type="video/mp4"
            />
          </video>
          <video
            className="careers-hero-video careers-hero-video-mobile"
            autoPlay
            loop
            muted
            playsInline
          >
            <source
              src="https://vmgnext.com/wp-content/uploads/2025/10/Vmg-Next-V4-440X400.mp4"
              type="video/mp4"
            />
          </video>
          <div className="careers-hero-overlay"></div>
        </div>

        <div className="careers-hero-content container">
          <div className="row">
            <div className="col-lg-9 col-12">
              <nav className="careers-breadcrumb" aria-label="Breadcrumb">
                <ol className="careers-breadcrumb-list">
                  <li>
                    <Link to="/">
                      <span>Home</span>
                    </Link>
                  </li>
                  <li className="careers-breadcrumb-sep" aria-hidden="true">
                    /
                  </li>
                  <li>
                    <span>Careers</span>
                  </li>
                </ol>
              </nav>

              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <div className="mission-wrapper careers-hero-badge-wrapper mb-0" aria-hidden="true">
                  <p className="highlights">Careers</p>
                </div>
                <span className="vmg-careers-live-pill">
                  <span className="vmg-careers-live-dot"></span>
                  {visibleJobs.length} Open Roles in Utah
                </span>
              </div>

              <h1 className="careers-hero-title">
                Build Something <span className="careers-red">That Lasts.</span>
              </h1>

              <p className="careers-hero-subtitle">
                Join VMG NeXT — Utah&apos;s premier commercial construction team. We move with
                purpose, lead with action, and build careers as strong as the structures we create.
              </p>

              <div className="careers-hero-cta d-flex flex-wrap gap-3">
                <a href="#open-positions" className="global-btn-white">
                  <span className="btn-text-wrapper">
                    <span className="btn-text">View Open Positions ({visibleJobs.length})</span>
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => openQuickApply('General Talent Application')}
                  className="vmg-careers-hero-ghost-btn"
                >
                  <i className="fa-solid fa-bolt"></i>
                  <span>Quick Apply in 60s</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHY VMG NeXT + GROWTH PATHWAY */}
      <section className="careers-why-section" aria-labelledby="why-vmgnext-heading">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-5 col-12 careers-why-left">
              <div className="mission-wrapper" aria-hidden="true">
                <p className="highlights">Why VMG NeXT</p>
              </div>
              <h2 id="why-vmgnext-heading" className="careers-section-title">
                More Than a Job.
                <br />A Career Worth Building.
              </h2>
              <p className="careers-why-para">
                At VMG NeXT, we don&apos;t just build structures — we build futures. We&apos;re a{' '}
                <strong>commercial construction company in Utah</strong> driven by excellence,
                grounded in integrity, and committed to the growth of every single person on our
                team.
              </p>
              <p className="careers-why-para">
                Whether you&apos;re an experienced professional or just starting your career in{' '}
                <strong>construction in Salt Lake City</strong>, you&apos;ll find a place where your
                work matters and your potential has no ceiling.
              </p>
              <p className="careers-why-para">
                <Link to="/about-us" className="careers-link-red">
                  Learn more about who we are →
                </Link>
              </p>
            </div>

            <div className="col-lg-7 col-12">
              <div className="careers-stats-grid" role="list">
                <div className="careers-stat-card" role="listitem">
                  <div className="careers-stat-number">
                    20<span className="careers-stat-plus">+</span>
                  </div>
                  <div className="careers-stat-label">Years of Excellence</div>
                </div>
                <div className="careers-stat-card" role="listitem">
                  <div className="careers-stat-number">
                    220<span className="careers-stat-plus">+</span>
                  </div>
                  <div className="careers-stat-label">Projects Completed</div>
                </div>
                <div className="careers-stat-card" role="listitem">
                  <div className="careers-stat-number">
                    100<span className="careers-stat-plus">%</span>
                  </div>
                  <div className="careers-stat-label">Client Satisfaction</div>
                </div>
                <div className="careers-stat-card careers-stat-card--dark" role="listitem">
                  <div className="careers-stat-highlight">&quot;We win together.&quot;</div>
                  <div className="careers-stat-label">— VMG NeXT Culture</div>
                </div>
              </div>
            </div>
          </div>

          {/* Career Progression Strip */}
          <div className="vmg-career-pathway-card">
            <div className="vmg-career-pathway-header">
              <div>
                <span className="vmg-career-pathway-eyebrow">CAREER PROGRESSION</span>
                <h3 className="vmg-career-pathway-title">Real Upward Mobility From Field to Leadership</h3>
              </div>
              <a href="#open-positions" className="vmg-career-pathway-link">
                Explore Open Roles <i className="fa-solid fa-arrow-right"></i>
              </a>
            </div>
            <div className="row g-3">
              {careerPathSteps.map((s) => (
                <div className="col-lg-3 col-md-6 col-12" key={s.step}>
                  <div className="vmg-career-step-box">
                    <div className="vmg-career-step-top">
                      <span className="vmg-career-step-num">{s.step}</span>
                      <span className="vmg-career-step-tag">{s.tag}</span>
                    </div>
                    <h4 className="vmg-career-step-role">{s.role}</h4>
                    <p className="vmg-career-step-desc">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. BENEFITS */}
      <section className="careers-benefits-section" aria-labelledby="benefits-heading">
        <div className="container">
          <div className="row">
            <div className="col-12 text-center">
              <div
                className="mission-wrapper"
                style={{ justifyContent: 'center' }}
                aria-hidden="true"
              >
                <p className="highlights">Benefits</p>
              </div>
              <h2
                id="benefits-heading"
                className="careers-section-title careers-section-title--center"
              >
                What We Offer Our Team
              </h2>
              <p className="careers-benefits-intro">
                We believe that taking care of our people is the foundation of every great project.
              </p>
            </div>
          </div>

          <ul className="row g-4 careers-benefits-grid" role="list">
            {benefits.map((b) => (
              <li className="col-lg-4 col-md-6 col-12" role="listitem" key={b.num}>
                <article className="careers-benefit-card vmg-benefit-card-pro">
                  <div className="vmg-benefit-card-top">
                    <div className="careers-benefit-icon mb-0" aria-hidden="true">
                      <i className={b.icon}></i>
                    </div>
                    <span className="vmg-benefit-num">{b.num}</span>
                  </div>
                  <h3 className="careers-benefit-title">{b.title}</h3>
                  <p className="careers-benefit-para">{b.desc}</p>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. OPEN POSITIONS + FILTER BAR + YOLANDA RESUME BANNER */}
      <section
        className="careers-positions-section"
        id="open-positions"
        aria-labelledby="positions-heading"
      >
        <div className="container">
          <div className="row align-items-end mb-4">
            <div className="col-lg-7 col-12">
              <div className="mission-wrapper" aria-hidden="true">
                <p className="highlights">Now Hiring</p>
              </div>
              <h2 id="positions-heading" className="careers-section-title mb-2">
                Open Construction Jobs in Utah
              </h2>
              <p className="careers-positions-intro mb-0">
                Filter by department or apply in under 60 seconds. Every application goes straight to
                our hiring leadership.
              </p>
            </div>
            <div className="col-lg-5 col-12 mt-3 mt-lg-0">
              <div className="vmg-blog-search-box" style={{ width: '100%' }}>
                <i className="fa-solid fa-magnifying-glass"></i>
                <input
                  type="text"
                  value={jobQuery}
                  onChange={(e) => setJobQuery(e.target.value)}
                  placeholder="Search role, city, or trade..."
                  className="vmg-blog-search-input"
                  aria-label="Search open positions"
                />
                {jobQuery && (
                  <button
                    type="button"
                    className="vmg-blog-search-clear"
                    onClick={() => setJobQuery('')}
                    aria-label="Clear role search"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Department Filter Bar */}
          <div className="vmg-careers-filter-bar mb-4">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`vmg-blog-filter-pill ${selectedDept === dept ? 'active' : ''}`}
              >
                <span>{dept === 'ALL' ? 'All Departments' : dept}</span>
                <span className="vmg-blog-filter-count">{deptCounts[dept] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="careers-positions-list" role="list">
            {filteredJobs.length === 0 ? (
              <div className="vmg-careers-empty">
                <p className="mb-3">No roles match &ldquo;{jobQuery || selectedDept}&rdquo; right now.</p>
                <button
                  type="button"
                  className="vmg-blog-filter-pill active"
                  onClick={() => {
                    setSelectedDept('ALL');
                    setJobQuery('');
                  }}
                >
                  Show All Open Roles
                </button>
              </div>
            ) : (
              filteredJobs.map((job) => (
                <article className="careers-position-card vmg-position-card-pro" role="listitem" key={job.id}>
                  <div className="careers-position-left">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                      <span className="careers-position-type">{job.type}</span>
                      <span className="vmg-position-dept-chip">{job.department}</span>
                    </div>
                    <h3 className="careers-position-title">{job.title}</h3>
                    <div className="careers-position-meta">
                      <span>
                        <i className="fa-solid fa-location-dot" aria-hidden="true"></i> {job.location}
                      </span>
                      <span>
                        <i className="fa-solid fa-building" aria-hidden="true"></i> Commercial &amp; Concrete
                      </span>
                    </div>
                    <p className="careers-position-desc">{job.description}</p>
                  </div>
                  <div className="careers-position-right vmg-position-actions">
                    <button
                      type="button"
                      onClick={() => openQuickApply(job.title)}
                      className="vmg-quick-apply-btn"
                    >
                      <i className="fa-solid fa-bolt"></i>
                      <span>Quick Apply</span>
                    </button>
                    <a
                      href={`mailto:${settings.emailCareers}?subject=Application for ${encodeURIComponent(
                        job.title
                      )} — VMG NeXT Careers`}
                      className="vmg-email-apply-link"
                    >
                      <i className="fa-regular fa-envelope"></i>
                      <span>Email Resume</span>
                    </a>
                  </div>
                </article>
              ))
            )}
          </div>

          <div className="careers-resume-banner" aria-labelledby="resume-banner-title">
            <div className="careers-resume-banner-inner">
              <div className="careers-resume-icon-box" aria-hidden="true">
                <i className="fa-solid fa-paper-plane"></i>
              </div>
              <div className="careers-resume-content">
                <span className="careers-resume-badge">Direct Talent Network</span>
                <h3 id="resume-banner-title" className="careers-resume-title">
                  Don&apos;t See The Right Role?
                </h3>
                <p className="careers-resume-desc">
                  We are always expanding our Utah commercial construction team. Email your resume
                  directly to Yolanda Galvan or submit a quick profile and we will match you with
                  upcoming positions.
                </p>
                <div className="careers-resume-email-chip">
                  <i className="fa-solid fa-envelope"></i>
                  <span>
                    Direct Email: <strong>{settings.emailCareers}</strong>
                  </span>
                </div>
              </div>
              <div className="careers-resume-action d-flex flex-column gap-2">
                <a
                  href={`mailto:${settings.emailCareers}?subject=General Resume Submission — VMG NeXT Careers`}
                  className="careers-resume-btn"
                >
                  <i className="fa-solid fa-paper-plane"></i>
                  <span>Send Resume to Yolanda</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. VERTICAL VIDEO TESTIMONIALS (Valerie, Victor, Scott) */}
      <section className="careers-testimonials-section" aria-labelledby="testimonials-heading">
        <div className="container">
          <div className="row">
            <div className="col-12 text-center">
              <div
                className="mission-wrapper"
                style={{ justifyContent: 'center' }}
                aria-hidden="true"
              >
                <p className="highlights" style={{ borderColor: '#fff', color: '#fff' }}>
                  Our Team
                </p>
              </div>
              <h2
                id="testimonials-heading"
                className="careers-section-title careers-section-title--white careers-section-title--center"
              >
                Hear From Our Team
              </h2>
              <p className="careers-testi-intro">
                Real stories from the people who build VMG NeXT every day. See what it&apos;s like
                to grow your career with us.
              </p>
            </div>
          </div>

          <div className="row g-4 justify-content-center careers-testi-grid" role="list">
            {[
              {
                name: 'Valerie',
                role: 'Leadership & Brand',
                src: 'https://vmgnext.com/wp-content/uploads/2026/08/VMGNEXT_WEBSITEVIDEO_VALERIE.mp4',
              },
              {
                name: 'Victor Galvan',
                role: 'CEO & Founder',
                src: 'https://vmgnext.com/wp-content/uploads/2026/08/VMGNEXT_WEBSITEVIDEO_VICTOR.mp4',
              },
              {
                name: 'Scott Longhurst',
                role: 'Director of Operations',
                src: 'https://vmgnext.com/wp-content/uploads/2026/08/VMGNEXT_WEBSITEVIDEO_SCOTT_1.mp4',
              },
            ].map((reel) => (
              <div className="col-lg-4 col-md-5 col-sm-8 col-12" role="listitem" key={reel.name}>
                <div className="careers-video-card vmg-career-reel-card">
                  <div className="careers-video-wrapper">
                    <video className="careers-vertical-video" controls playsInline preload="metadata">
                      <source src={reel.src} type="video/mp4" />
                    </video>
                  </div>
                  <div className="careers-testi-info mt-3">
                    <div className="careers-testi-name">{reel.name}</div>
                    <div className="careers-testi-role">{reel.role} · VMG NeXT</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUICK APPLY MODAL */}
      {applyModalJob && (
        <div
          className="vmg-apply-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-apply-title"
          onClick={() => setApplyModalJob(null)}
        >
          <div className="vmg-apply-modal vmg-std-modal" onClick={(e) => e.stopPropagation()}>
            <div className="vmg-apply-modal-header">
              <div>
                <span className="vmg-apply-eyebrow">VMG NeXT CAREERS · QUICK APPLY</span>
                <h3 id="quick-apply-title" className="vmg-apply-title">
                  {applyModalJob}
                </h3>
              </div>
              <button
                type="button"
                className="vmg-apply-close"
                onClick={() => setApplyModalJob(null)}
                aria-label="Close quick apply modal"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {applySubmitted ? (
              <div className="vmg-apply-success">
                <div className="vmg-apply-success-icon">
                  <i className="fa-solid fa-circle-check"></i>
                </div>
                <h4>Application Received!</h4>
                <p>
                  Thank you, <strong>{applicantName}</strong>. Your interest in{' '}
                  <strong>{applyModalJob}</strong> has been logged for our Utah hiring team.
                </p>
                <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">
                  <a
                    href={`mailto:${settings.emailCareers}?subject=${encodeURIComponent(
                      `Application: ${applyModalJob} — ${applicantName}`
                    )}&body=${encodeURIComponent(
                      `Name: ${applicantName}\nEmail: ${applicantEmail}\nPhone: ${applicantPhone}\nExperience: ${applicantExp}\nNotes: ${applicantNote}`
                    )}`}
                    className="vmg-quick-apply-btn"
                  >
                    <i className="fa-regular fa-envelope"></i> Attach Resume via Email
                  </a>
                  <button
                    type="button"
                    className="vmg-email-apply-link"
                    onClick={() => setApplyModalJob(null)}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleQuickApplySubmit} className="vmg-apply-form">
                <div className="row g-3">
                  <div className="col-md-6 col-12">
                    <label className="vmg-apply-label">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="John Doe"
                      className="vmg-apply-input"
                    />
                  </div>
                  <div className="col-md-6 col-12">
                    <label className="vmg-apply-label">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      placeholder="john@example.com"
                      className="vmg-apply-input"
                    />
                  </div>
                  <div className="col-md-6 col-12">
                    <label className="vmg-apply-label">Phone Number</label>
                    <input
                      type="tel"
                      value={applicantPhone}
                      onChange={(e) => setApplicantPhone(e.target.value)}
                      placeholder="(801) 555-0199"
                      className="vmg-apply-input"
                    />
                  </div>
                  <div className="col-md-6 col-12">
                    <label className="vmg-apply-label">Construction Experience</label>
                    <select
                      value={applicantExp}
                      onChange={(e) => setApplicantExp(e.target.value)}
                      className="vmg-apply-input"
                    >
                      <option>0–2 Years</option>
                      <option>3–5 Years</option>
                      <option>5–10 Years</option>
                      <option>10+ Years</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="vmg-apply-label">Trade Specialty, Certifications or Resume URL</label>
                    <textarea
                      rows={3}
                      value={applicantNote}
                      onChange={(e) => setApplicantNote(e.target.value)}
                      placeholder="OSHA-30, ACI certification, tilt-up/concrete background, or LinkedIn link..."
                      className="vmg-apply-input"
                    />
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button
                    type="button"
                    className="vmg-email-apply-link"
                    onClick={() => setApplyModalJob(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="vmg-quick-apply-btn">
                    <i className="fa-solid fa-paper-plane"></i>
                    <span>Submit Application</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 6. PREFOOTER CTA */}
      <PreFooterCta
        badge="CAREERS"
        heading="Ready to Build Your Career?"
        phoneSubtext="Have questions about our roles? Give Us a Call"
        formHeading="Join Utah's premier commercial construction team. Submit your details below to get started."
        showExploreLinks={true}
      />
    </div>
  );
}

/* ============================================================================
   7. RESTORATION PAGE (Exact 1:1 DOM & CSS from https://vmgnext.com/restoration/)
   ============================================================================ */
export function RestorationPage() {
  const { openEstimateModal } = useVmg();
  const [filter, setFilter] = useState<string>('all');
  const restoSwiperRef = useRef<HTMLDivElement | null>(null);
  const restoWrapperRef = useRef<HTMLDivElement | null>(null);

  const restoCounts: Record<string, number> = {
    all: INITIAL_RESTORATION.length,
    'wall-repairs': INITIAL_RESTORATION.filter((i) => i.category === 'wall-repairs').length,
    'concrete-pourbacks': INITIAL_RESTORATION.filter((i) => i.category === 'concrete-pourbacks').length,
    'door-stoops': INITIAL_RESTORATION.filter((i) => i.category === 'door-stoops').length,
    'wood-decks': INITIAL_RESTORATION.filter((i) => i.category === 'wood-decks').length,
  };

  const filteredItems =
    filter === 'all'
      ? INITIAL_RESTORATION
      : INITIAL_RESTORATION.filter((item) => item.category === filter);

  useEffect(() => {
    let instance: any = null;
    let timer: any;

    const initRestoSwiper = () => {
      if (!window.Swiper) {
        timer = setTimeout(initRestoSwiper, 200);
        return;
      }
      if (restoSwiperRef.current && restoWrapperRef.current) {
        const slideWidth = 280;
        const gap = 40;
        const totalWidth =
          filteredItems.length * slideWidth + (filteredItems.length - 1) * gap;
        const fitsOnScreen = totalWidth < window.innerWidth;

        if (fitsOnScreen) {
          restoWrapperRef.current.style.justifyContent = 'center';
          restoWrapperRef.current.style.transform = 'none';
          instance = new window.Swiper(restoSwiperRef.current, {
            slidesPerView: 'auto',
            spaceBetween: 40,
            loop: false,
            autoplay: false,
            centeredSlides: false,
            freeMode: false,
            grabCursor: false,
          });
        } else {
          restoWrapperRef.current.style.justifyContent = '';
          instance = new window.Swiper(restoSwiperRef.current, {
            slidesPerView: 'auto',
            spaceBetween: 40,
            loop: filteredItems.length >= 4,
            speed: 4000,
            autoplay: {
              delay: 0,
              disableOnInteraction: false,
            },
            freeMode: true,
            grabCursor: true,
          });
        }
      }
    };

    initRestoSwiper();
    return () => {
      if (timer) clearTimeout(timer);
      if (instance) {
        try {
          instance.destroy(true, true);
        } catch {
          // ignore
        }
      }
    };
  }, [filter, filteredItems.length]);

  return (
    <div id="post-398" className="content post-398 page type-page status-publish hentry">
      {/* 1. SERVICE INTRO SECTION */}
      <div
        className="service-intro-section"
        style={{ paddingTop: '100px', paddingBottom: '50px', backgroundColor: '#ffffff' }}
      >
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 text-center">
              <img
                src="https://vmgnext.com/wp-content/uploads/2026/02/Services_resto2.jpg"
                alt="Detailed view of concrete repair work in Salt Lake City"
                className="resto-main-img"
                style={{ width: '80%', borderRadius: '8px' }}
              />
            </div>
            <div className="col-lg-6">
              <div className="home-about-wrapper">
                <p className="home-about">RESTORATION DIVISION</p>
              </div>
              <h2 className="home-about-title">Expert Structural Restoration in Utah</h2>
              <p style={{ fontSize: '1.1rem', lineHeight: 1.7, color: '#555' }}>
                From aging infrastructure to structures compromised by wear or damage, VMG
                NeXT&apos;s Restoration Division provides specialized solutions to extend the life
                and performance of your assets. We serve property management companies, general
                contractors, and homeowners across <strong>Salt Lake City</strong>,{' '}
                <strong>Park City</strong>, and all of <strong>Utah</strong>.
              </p>
              <div className="d-flex flex-wrap gap-2 mt-3 mb-4">
                {['Foundation Wall Repairs', 'Concrete Pourbacks', 'Structural Additions', 'Surface Sealing'].map((cap) => (
                  <span key={cap} className="vmg-resto-cap-pill">
                    <i className="fa-solid fa-check"></i> {cap}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => openEstimateModal('Structural Restoration')}
                className="vmg-quick-apply-btn"
              >
                <i className="fa-solid fa-shield-halved"></i>
                <span>Request Structural Inspection</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. RESTORATION HERO SECTION */}
      <div className="restoration-hero-section">
        <div className="container">
          <h1 className="home-about-title">Every Structure Tells a Story</h1>
          <p className="sub-headline">
            Our job is to bring it back stronger, safer, and{' '}
            <strong>ready for the future.</strong>
          </p>
          <ul className="restoration-checklist">
            <li>
              <i className="fa-solid fa-check-circle"></i> Concrete Repair &amp; Strengthening
            </li>
            <li>
              <i className="fa-solid fa-check-circle"></i> Structural Restoration
            </li>
            <li>
              <i className="fa-solid fa-check-circle"></i> Surface Finishing &amp; Sealing
            </li>
          </ul>
        </div>
      </div>

      {/* 3. RESTORATION GALLERY SECTION */}
      <div className="restoration-gallery-section">
        <div className="section-header">
          <div className="home-about-wrapper" style={{ justifyContent: 'center' }}>
            <p className="home-about">OUR WORK</p>
          </div>
          <h2 className="home-about-title">Restoration Projects Gallery</h2>
        </div>

        <div className="project-filters" id="projectFilters">
          <button
            type="button"
            className={`project-filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Projects ({restoCounts.all})
          </button>
          <button
            type="button"
            className={`project-filter-btn ${filter === 'wall-repairs' ? 'active' : ''}`}
            onClick={() => setFilter('wall-repairs')}
          >
            Structural Foundation Wall Repairs ({restoCounts['wall-repairs']})
          </button>
          <button
            type="button"
            className={`project-filter-btn ${filter === 'concrete-pourbacks' ? 'active' : ''}`}
            onClick={() => setFilter('concrete-pourbacks')}
          >
            Concrete Pourbacks ({restoCounts['concrete-pourbacks']})
          </button>
          <button
            type="button"
            className={`project-filter-btn ${filter === 'door-stoops' ? 'active' : ''}`}
            onClick={() => setFilter('door-stoops')}
          >
            Concrete Additions ({restoCounts['door-stoops']})
          </button>
          <button
            type="button"
            className={`project-filter-btn ${filter === 'wood-decks' ? 'active' : ''}`}
            onClick={() => setFilter('wood-decks')}
          >
            Wood Decks ({restoCounts['wood-decks']})
          </button>
        </div>

        <p
          style={{
            textAlign: 'center',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '12px',
            color: '#666',
            marginBottom: '22px',
          }}
        >
          Showing <strong>{filteredItems.length}</strong> structural restoration photos
        </p>

        <div className="swiper resto-gallery-swiper" id="restoGallerySwiper" ref={restoSwiperRef}>
          <div className="swiper-wrapper" id="restoGalleryWrapper" ref={restoWrapperRef}>
            {filteredItems.map((item) => (
              <div className="swiper-slide" key={item.id}>
                <div className="resto-gallery-item">
                  <img src={item.img} alt={item.label} />
                  <span className="project-badge">{item.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. OUR PROCESS SECTION */}
      <div
        className="our-process-section"
        style={{ padding: '100px 0', backgroundColor: '#f9f9f9' }}
      >
        <div className="container">
          <div className="row">
            <div className="col-12 text-center" style={{ marginBottom: '60px' }}>
              <div className="home-about-wrapper" style={{ justifyContent: 'center' }}>
                <p className="home-about">OUR APPROACH</p>
              </div>
              <h2 className="home-about-title">A Disciplined Process You Can Trust</h2>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-4 mb-4">
              <div className="process-card">
                <div className="process-number">1</div>
                <h4>Assessment &amp; Diagnostics</h4>
                <p>
                  We begin with a thorough investigation to identify the root cause of the damage or
                  deterioration, ensuring our solution is precise and effective.
                </p>
              </div>
            </div>
            <div className="col-lg-4 mb-4">
              <div className="process-card">
                <div className="process-number">2</div>
                <h4>Strategy &amp; Solution Design</h4>
                <p>
                  We develop a tailored restoration plan using advanced materials and proven
                  engineering techniques to ensure long-term structural integrity.
                </p>
              </div>
            </div>
            <div className="col-lg-4 mb-4">
              <div className="process-card">
                <div className="process-number">3</div>
                <h4>Execution &amp; Quality Control</h4>
                <p>
                  Our expert team executes the restoration with meticulous attention to detail,
                  adhering to the highest standards of safety and quality at every step.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. PREFOOTER CTA */}
      <PreFooterCta />
    </div>
  );
}

/* ============================================================================
   8. BLOG PAGE & SINGLE BLOG POST PAGE (Powered by AI Auto-Publisher in /admin)
   ============================================================================ */
function getAuthorInitials(name: string) {
  const clean = name.replace(/·.*$/, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'VM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function BlogPage() {
  const { blogs, openEstimateModal } = useVmg();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'quick'>('newest');
  const [onlyAi, setOnlyAi] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = viewMode === 'list' ? 10 : 8;

  const categories = ['ALL', ...Array.from(new Set(blogs.map((b) => b.category)))];
  const categoryCounts: Record<string, number> = {
    ALL: blogs.length,
  };
  blogs.forEach((b) => {
    categoryCounts[b.category] = (categoryCounts[b.category] || 0) + 1;
  });

  const popularTopics = Array.from(
    new Set(blogs.flatMap((b) => b.seoKeywords || []))
  ).slice(0, 10);

  const latestBriefs = [...blogs]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 5);

  const q = searchQuery.trim().toLowerCase();
  const filteredBlogs = blogs
    .filter((b) => {
      if (selectedCategory !== 'ALL' && b.category !== selectedCategory) return false;
      if (onlyAi && !b.aiGenerated) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        (b.seoKeywords || []).some((k) => k.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'oldest') return a.publishedAt.localeCompare(b.publishedAt);
      if (sortBy === 'quick') return parseInt(a.readTime, 10) - parseInt(b.readTime, 10);
      return b.publishedAt.localeCompare(a.publishedAt);
    });

  const showFeatured =
    page === 1 && filteredBlogs.length > 1 && selectedCategory === 'ALL' && !q && !onlyAi;
  const featuredPost = showFeatured ? filteredBlogs[0] : null;
  const poolForGrid = showFeatured ? filteredBlogs.slice(1) : filteredBlogs;
  const totalPages = Math.max(1, Math.ceil(poolForGrid.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visiblePosts = poolForGrid.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      {/* SLIM EDITORIAL MASTHEAD (Puts articles & search immediately above the fold) */}
      <section className="vmg-blog-masthead">
        <div className="container">
          <div className="row align-items-end g-3">
            <div className="col-lg-8 col-12">
              <div className="mission-wrapper mb-2">
                <p className="highlights">FIELD JOURNAL &amp; AI INSIGHTS · {blogs.length} ARTICLES</p>
              </div>
              <h1 className="vmg-blog-masthead-title">
                VMG NeXT <span className="careers-red">FIELD JOURNAL</span>
              </h1>
              <p className="vmg-blog-masthead-sub">
                Engineering briefs, commercial concrete playbooks, and Utah construction intelligence
                built for General Contractors and developers.
              </p>
            </div>
            <div className="col-lg-4 col-12 d-flex justify-content-lg-end">
              <button
                type="button"
                onClick={() => openEstimateModal()}
                className="vmg-btn-primary"
              >
                <span>Request an Estimate →</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL INDEX + STICKY DISCOVERY SIDEBAR (Built cleanly for 20+ Articles) */}
      <section className="vmg-blog-section" style={{ padding: '32px 0 76px' }}>
        <div className="container">
          {/* Filter + Sort + View Switcher + Search Toolbar */}
          <div className="vmg-blog-toolbar" style={{ marginBottom: '28px', padding: '12px 16px' }}>
            <div className="vmg-blog-filters">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setPage(1);
                  }}
                  className={`vmg-blog-filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                >
                  <span>{cat}</span>
                  <span className="vmg-blog-filter-count">{categoryCounts[cat] ?? 0}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOnlyAi((v) => !v);
                  setPage(1);
                }}
                className={`vmg-blog-filter-pill ${onlyAi ? 'active' : ''}`}
              >
                <i
                  className="fa-solid fa-wand-magic-sparkles"
                  style={{ color: onlyAi ? '#ff8080' : '#E70000' }}
                ></i>
                <span>AI Briefs</span>
              </button>
            </div>

            <div className="vmg-blog-toolbar-right">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as 'newest' | 'oldest' | 'quick');
                  setPage(1);
                }}
                className="vmg-blog-sort-select"
                aria-label="Sort blog articles"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="quick">Quick Reads</option>
              </select>

              <div className="vmg-blog-search-box" style={{ minWidth: '195px' }}>
                <i className="fa-solid fa-magnifying-glass"></i>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search articles or topics..."
                  className="vmg-blog-search-input"
                  aria-label="Search blog articles"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="vmg-blog-search-clear"
                    onClick={() => {
                      setSearchQuery('');
                      setPage(1);
                    }}
                    aria-label="Clear search"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                )}
              </div>

              <div className="vmg-blog-view-switch" role="group" aria-label="View layout">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('list');
                    setPage(1);
                  }}
                  className={`vmg-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  title="Compact Editorial List (Best for 20+ blogs)"
                >
                  <i className="fa-solid fa-list"></i>
                  <span>List</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('grid');
                    setPage(1);
                  }}
                  className={`vmg-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  title="Card Grid"
                >
                  <i className="fa-solid fa-grip"></i>
                  <span>Grid</span>
                </button>
              </div>
            </div>
          </div>

          <div className="row g-4 align-items-start">
            {/* MAIN FEED */}
            <div className="col-lg-8 col-12">
              {filteredBlogs.length === 0 ? (
                <div
                  style={{
                    background: '#ffffff',
                    borderRadius: '20px',
                    border: '1px solid rgba(24,24,24,0.09)',
                    padding: '48px 24px',
                    textAlign: 'center',
                  }}
                >
                  <i
                    className="fa-regular fa-newspaper"
                    style={{ fontSize: '34px', color: '#E70000', marginBottom: '12px' }}
                  ></i>
                  <h2 className="vmg-related-heading" style={{ marginBottom: '8px' }}>
                    No matching articles found
                  </h2>
                  <p style={{ color: '#555', fontSize: '14.5px', marginBottom: '20px' }}>
                    Try clearing your search or resetting the category filter.
                  </p>
                  <button
                    type="button"
                    className="vmg-blog-filter-pill active"
                    onClick={() => {
                      setSelectedCategory('ALL');
                      setSearchQuery('');
                      setOnlyAi(false);
                      setPage(1);
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  {/* Compact Featured Lead Story */}
                  {featuredPost && (
                    <article className="vmg-featured-post vmg-featured-post--compact mb-4">
                      <Link
                        to={`/blog/${featuredPost.slug}`}
                        className="vmg-featured-media"
                        aria-label={featuredPost.title}
                      >
                        <div className="vmg-featured-badges">
                          <span className="vmg-badge-crimson">
                            <i className="fa-solid fa-bolt"></i> Lead Brief
                          </span>
                          <span className="vmg-badge-glass">{featuredPost.category}</span>
                        </div>
                        <img src={featuredPost.coverImage} alt={featuredPost.title} />
                      </Link>

                      <div className="vmg-featured-body">
                        <div>
                          <div className="vmg-blog-meta-row" style={{ marginBottom: '8px' }}>
                            <span>
                              <i className="fa-regular fa-calendar" style={{ color: '#E70000' }}></i>
                              {featuredPost.publishedAt}
                            </span>
                            <span>
                              <i className="fa-regular fa-clock" style={{ color: '#E70000' }}></i>
                              {featuredPost.readTime}
                            </span>
                          </div>

                          <Link
                            to={`/blog/${featuredPost.slug}`}
                            style={{ textDecoration: 'none', color: 'inherit' }}
                          >
                            <h2 className="vmg-featured-title" style={{ fontSize: 'clamp(19px, 1.9vw, 24px)' }}>
                              {featuredPost.title}
                            </h2>
                          </Link>

                          <p className="vmg-featured-excerpt" style={{ WebkitLineClamp: 2, marginBottom: '12px' }}>
                            {featuredPost.excerpt}
                          </p>
                        </div>

                        <div className="vmg-featured-footer" style={{ paddingTop: '12px' }}>
                          <div className="vmg-author-pill">
                            <span className="vmg-author-avatar">
                              {getAuthorInitials(featuredPost.author)}
                            </span>
                            <span className="vmg-author-name">{featuredPost.author}</span>
                          </div>
                          <Link to={`/blog/${featuredPost.slug}`} className="vmg-read-arrow-btn">
                            <span>Read Brief</span>
                            <i className="fa-solid fa-arrow-right"></i>
                          </Link>
                        </div>
                      </div>
                    </article>
                  )}

                  {/* LIST VIEW (High-density Editorial Rows — Ideal for 20+ Articles) */}
                  {viewMode === 'list' ? (
                    <div className="vmg-blog-list-stack">
                      {visiblePosts.map((post) => (
                        <article className="vmg-blog-list-row" key={post.id}>
                          <Link
                            to={`/blog/${post.slug}`}
                            className="vmg-blog-list-thumb"
                            aria-label={post.title}
                          >
                            <img src={post.coverImage} alt={post.title} />
                          </Link>
                          <div className="vmg-blog-list-content">
                            <div className="vmg-blog-list-top">
                              <span className="vmg-blog-list-cat">{post.category}</span>
                              {post.aiGenerated && (
                                <span className="vmg-blog-list-ai">
                                  <i className="fa-solid fa-wand-magic-sparkles"></i> AI
                                </span>
                              )}
                              <span className="vmg-blog-list-dot">·</span>
                              <span className="vmg-blog-list-meta">{post.publishedAt}</span>
                              <span className="vmg-blog-list-dot">·</span>
                              <span className="vmg-blog-list-meta">{post.readTime}</span>
                            </div>

                            <Link to={`/blog/${post.slug}`} className="vmg-blog-list-title-link">
                              <h3 className="vmg-blog-list-title">{post.title}</h3>
                            </Link>

                            <p className="vmg-blog-list-excerpt">{post.excerpt}</p>

                            <div className="vmg-blog-list-footer">
                              <span className="vmg-blog-card-author">{post.author}</span>
                              <Link to={`/blog/${post.slug}`} className="vmg-blog-read-link">
                                <span>Read Article</span>
                                <i className="fa-solid fa-arrow-right"></i>
                              </Link>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    /* GRID VIEW (Clean 2-Col Magazine Grid inside 8-col main feed) */
                    <div className="row g-3">
                      {visiblePosts.map((post) => (
                        <div className="col-md-6 col-12" key={post.id}>
                          <article className="vmg-blog-card vmg-blog-card--compact">
                            <Link
                              to={`/blog/${post.slug}`}
                              className="vmg-blog-card-media"
                              aria-label={post.title}
                            >
                              <div className="vmg-blog-card-badges">
                                <span className="vmg-blog-cat-chip">{post.category}</span>
                                {post.aiGenerated && (
                                  <span className="vmg-blog-ai-chip">
                                    <i className="fa-solid fa-wand-magic-sparkles"></i> AI
                                  </span>
                                )}
                              </div>
                              <img src={post.coverImage} alt={post.title} />
                            </Link>

                            <div className="vmg-blog-card-body">
                              <div>
                                <div className="vmg-blog-card-meta" style={{ marginBottom: '8px' }}>
                                  <span>
                                    <i className="fa-regular fa-calendar"></i> {post.publishedAt}
                                  </span>
                                  <span>
                                    <i className="fa-regular fa-clock"></i> {post.readTime}
                                  </span>
                                </div>

                                <Link
                                  to={`/blog/${post.slug}`}
                                  style={{ textDecoration: 'none', color: 'inherit' }}
                                >
                                  <h3 className="vmg-blog-card-title">{post.title}</h3>
                                </Link>

                                <p className="vmg-blog-card-excerpt">{post.excerpt}</p>
                              </div>

                              <div className="vmg-blog-card-footer" style={{ paddingTop: '11px', marginTop: '8px' }}>
                                <span className="vmg-blog-card-author">{post.author}</span>
                                <Link to={`/blog/${post.slug}`} className="vmg-blog-read-link">
                                  <span>Read</span>
                                  <i className="fa-solid fa-arrow-right"></i>
                                </Link>
                              </div>
                            </div>
                          </article>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Pagination Controls */}
                  <div className="vmg-blog-pagination">
                    <span
                      style={{
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: '12px',
                        color: '#555',
                      }}
                    >
                      Showing <strong>{visiblePosts.length}</strong> of{' '}
                      <strong>{filteredBlogs.length}</strong> articles · Page{' '}
                      <strong>{safePage}</strong> of {totalPages}
                    </span>
                    {totalPages > 1 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <button
                          type="button"
                          className="vmg-page-btn"
                          disabled={safePage <= 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                        >
                          ← Prev
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                          <button
                            key={num}
                            type="button"
                            className={`vmg-page-btn ${safePage === num ? 'active' : ''}`}
                            onClick={() => setPage(num)}
                          >
                            {num}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="vmg-page-btn"
                          disabled={safePage >= totalPages}
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        >
                          Next →
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* STICKY DISCOVERY SIDEBAR */}
            <aside className="col-lg-4 col-12 vmg-blog-sidebar">
              {/* Quick Index */}
              <div className="vmg-blog-side-card">
                <div className="vmg-blog-side-head">
                  <span>QUICK INDEX</span>
                  <span className="vmg-blog-side-badge">Latest {latestBriefs.length}</span>
                </div>
                <div className="vmg-blog-quick-list">
                  {latestBriefs.map((item, idx) => (
                    <Link to={`/blog/${item.slug}`} className="vmg-blog-quick-item" key={item.id}>
                      <span className="vmg-blog-quick-num">0{idx + 1}</span>
                      <div>
                        <div className="vmg-blog-quick-title">{item.title}</div>
                        <div className="vmg-blog-quick-meta">
                          {item.category} · {item.readTime}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Popular Utah SEO Topics */}
              {popularTopics.length > 0 && (
                <div className="vmg-blog-side-card">
                  <div className="vmg-blog-side-head">
                    <span>POPULAR UTAH TOPICS</span>
                  </div>
                  <div className="vmg-blog-topic-cloud">
                    {popularTopics.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => {
                          setSearchQuery(kw);
                          setPage(1);
                        }}
                        className={`vmg-blog-topic-chip ${
                          searchQuery.toLowerCase() === kw.toLowerCase() ? 'active' : ''
                        }`}
                      >
                        #{kw}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Preconstruction & Estimating CTA */}
              <div className="vmg-blog-side-card vmg-blog-side-card--dark">
                <span className="vmg-blog-side-eyebrow">
                  <i className="fa-solid fa-helmet-safety"></i> UTAH ESTIMATING DESK
                </span>
                <h3 className="vmg-blog-side-dark-title">Planning a Concrete Project?</h3>
                <p className="vmg-blog-side-dark-desc">
                  Share your project scope, square footage, and Utah location to connect directly
                  with our commercial estimating team.
                </p>
                <button
                  type="button"
                  onClick={() => openEstimateModal()}
                  className="vmg-btn-primary w-100 justify-content-center"
                >
                  <span>Request an Estimate →</span>
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <PreFooterCta />
    </div>
  );
}

export function BlogPostDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { blogs, openEstimateModal } = useVmg();
  const post = blogs.find((b) => b.slug === slug) ?? blogs[0];
  const [readProgress, setReadProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setReadProgress(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  const handleCopyLink = () => {
    try {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      /* Clipboard unavailable */
    }
  };

  const relatedPosts = blogs.filter((b) => b.id !== post.id).slice(0, 3);

  return (
    <div>
      {/* Sticky Reading Progress Bar */}
      <div className="vmg-reading-progress-track" aria-hidden="true">
        <div
          className="vmg-reading-progress-bar"
          style={{ width: `${readProgress.toFixed(1)}%` }}
        />
      </div>

      {/* Editorial Article Header */}
      <header className="vmg-article-hero">
        <div className="container">
          <div className="vmg-article-hero-inner">
            <div className="vmg-article-topbar">
              <Link to="/blog" className="vmg-article-back-link">
                <i className="fa-solid fa-arrow-left"></i>
                <span>All Articles</span>
              </Link>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <span className="vmg-badge-crimson">{post.category}</span>
                {post.aiGenerated && (
                  <span className="vmg-badge-glass">
                    <i className="fa-solid fa-wand-magic-sparkles"></i> AI Studio Brief
                  </span>
                )}
              </div>
            </div>

            <h1 className="vmg-article-title">{post.title}</h1>
            <p className="vmg-article-lead">{post.excerpt}</p>

            <div className="vmg-article-meta-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className="vmg-author-avatar">{getAuthorInitials(post.author)}</span>
                <div>
                  <div className="vmg-author-name">{post.author}</div>
                  <div className="vmg-article-meta-chips" style={{ marginTop: '3px' }}>
                    <span>
                      <i className="fa-regular fa-calendar" style={{ color: '#E70000' }}></i>
                      {post.publishedAt}
                    </span>
                    <span>
                      <i className="fa-regular fa-clock" style={{ color: '#E70000' }}></i>
                      {post.readTime}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="vmg-article-share-btn"
              >
                <i className={copiedLink ? 'fa-solid fa-check' : 'fa-solid fa-share-nodes'}></i>
                <span>{copiedLink ? 'Link Copied!' : 'Share Article'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Article Canvas */}
      <section className="vmg-article-body-section">
        <div className="container">
          <div className="vmg-article-cover-wrap">
            <img src={post.coverImage} alt={post.title} />
          </div>

          <article
            className="vmg-blog-prose"
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

          {/* SEO Keywords & Provenance Strip */}
          {((post.seoKeywords && post.seoKeywords.length > 0) || post.promptUsed) && (
            <div className="vmg-article-tags-box">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#181818',
                    textTransform: 'uppercase',
                    marginRight: '4px',
                  }}
                >
                  Topics:
                </span>
                {(post.seoKeywords || []).map((kw) => (
                  <span key={kw} className="vmg-blog-kw-light">
                    #{kw}
                  </span>
                ))}
              </div>
              {post.aiGenerated && (
                <span
                  style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: '11px',
                    color: '#666',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <i className="fa-solid fa-wand-magic-sparkles" style={{ color: '#E70000' }}></i>
                  Published via VMG AI Studio
                </span>
              )}
            </div>
          )}

          {/* Estimating Consultation Banner */}
          <div className="vmg-article-cta-box">
            <div style={{ flex: '1 1 360px' }}>
              <h3 className="vmg-article-cta-title">
                Planning a Commercial Concrete Project in Utah?
              </h3>
              <p
                style={{
                  color: 'rgba(255,255,255,0.78)',
                  margin: 0,
                  fontFamily: '"DM Sans", sans-serif',
                  fontSize: '15px',
                  lineHeight: 1.6,
                }}
              >
                Connect directly with our Estimating Desk for quantity takeoffs, tilt-up feasibility,
                and structural consultations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openEstimateModal()}
              className="global-btn"
            >
              <span className="btn-text-wrapper">
                <span className="btn-text">Schedule a call</span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Related Articles Strip */}
      {relatedPosts.length > 0 && (
        <section className="vmg-related-section">
          <div className="container">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '28px',
              }}
            >
              <div>
                <p
                  style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: '#E70000',
                    margin: '0 0 6px',
                  }}
                >
                  Continue Reading
                </p>
                <h2 className="vmg-related-heading">More Field Insights from VMG NeXT</h2>
              </div>
              <Link to="/blog" className="vmg-blog-read-link" style={{ fontSize: '13.5px' }}>
                <span>View All Articles</span>
                <i className="fa-solid fa-arrow-right"></i>
              </Link>
            </div>

            <div className="row g-4">
              {relatedPosts.map((rel) => (
                <div
                  className={relatedPosts.length === 2 ? 'col-md-6 col-12' : 'col-lg-4 col-md-6 col-12'}
                  key={rel.id}
                >
                  <article className="vmg-blog-card">
                    <Link
                      to={`/blog/${rel.slug}`}
                      className="vmg-blog-card-media"
                      aria-label={rel.title}
                    >
                      <div className="vmg-blog-card-badges">
                        <span className="vmg-blog-cat-chip">{rel.category}</span>
                        {rel.aiGenerated && (
                          <span className="vmg-blog-ai-chip">
                            <i className="fa-solid fa-wand-magic-sparkles"></i> AI
                          </span>
                        )}
                      </div>
                      <img src={rel.coverImage} alt={rel.title} />
                    </Link>
                    <div className="vmg-blog-card-body">
                      <div>
                        <div className="vmg-blog-card-meta">
                          <span>
                            <i className="fa-regular fa-calendar"></i> {rel.publishedAt}
                          </span>
                          <span>
                            <i className="fa-regular fa-clock"></i> {rel.readTime}
                          </span>
                        </div>
                        <Link
                          to={`/blog/${rel.slug}`}
                          style={{ textDecoration: 'none', color: 'inherit' }}
                        >
                          <h3 className="vmg-blog-card-title">{rel.title}</h3>
                        </Link>
                        <p className="vmg-blog-card-excerpt">{rel.excerpt}</p>
                      </div>
                      <div className="vmg-blog-card-footer">
                        <span className="vmg-blog-card-author">{rel.author}</span>
                        <Link to={`/blog/${rel.slug}`} className="vmg-blog-read-link">
                          <span>Read</span>
                          <i className="fa-solid fa-arrow-right"></i>
                        </Link>
                      </div>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <PreFooterCta />
    </div>
  );
}

/* ============================================================================
   9. CONTACT PAGE (Exact 1:1 DOM & CSS from https://vmgnext.com/contact-us/)
   ============================================================================ */
export function ContactPage() {
  const { settings, submitEstimateLead, openEstimateModal } = useVmg();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('');
  const [message, setMessage] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) return;
    submitEstimateLead({
      fullName: name.trim(),
      company: 'Contact Page Inquiry',
      email: email.trim(),
      phone: phone.trim(),
      serviceType: service || 'Commercial Construction',
      estimatedSqft: 'TBD',
      budgetRange: 'TBD',
      projectLocation: 'Utah',
      timeline: 'Within 60 Days',
      message: message.trim() || 'Contact Us form inquiry.',
    });
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setService('');
    setMessage('');
  };

  return (
    <div>
      {/* 1. CINEMATIC ARCHITECTURAL CONTACT HERO */}
      <section className="vmg-about-hero" style={{ minHeight: '460px', paddingBottom: '56px' }}>
        <img
          src="https://vmgnext.com/wp-content/uploads/2026/02/Contact_new1.jpg"
          alt="Contact VMG NeXT for commercial construction projects in Utah"
          className="vmg-about-hero-bg"
        />
        <div className="vmg-about-hero-overlay" />

        <div className="container vmg-about-hero-content">
          <div className="vmg-about-hero-top" style={{ marginBottom: 0 }}>
            <span className="vmg-about-hero-eyebrow">CONTACT VMG NeXT CONSTRUCTION</span>
            <h1 className="vmg-about-hero-title">
              Let&apos;s Scope Your Next<br />
              <span>Utah Concrete Project.</span>
            </h1>
            <p className="vmg-about-hero-sub">
              Serving General Contractors, developers, and property owners across Salt Lake City, Park City, Utah County, and Ogden.
            </p>
            <div className="vmg-about-hero-actions">
              <button
                type="button"
                onClick={() => openEstimateModal()}
                className="vmg-btn-primary"
              >
                Start Guided Estimate <span>→</span>
              </button>
              <a
                href={`tel:+1${settings.phone.replace(/[^0-9]/g, '')}`}
                className="vmg-btn-ghost-dark"
              >
                Call {settings.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CONTACT INFO CARDS */}
      <div className="section-contact-info">
        <div className="container">
          <div className="row">
            <div className="col-lg-4">
              <a href={`mailto:${settings.emailGeneral}`} className="contact-info-link">
                <div className="info-card">
                  <img
                    src="https://vmgnext.com/wp-content/uploads/2025/06/mail.png"
                    alt="mail icon"
                    className="info-icon"
                  />
                  <h3 className="info-title">Email Us</h3>
                  <p className="info-para">
                    <strong>{settings.emailGeneral}</strong> — Reach out to our team directly.
                  </p>
                </div>
              </a>
            </div>
            <div className="col-lg-4">
              <a
                href={`tel:${settings.phone.replace(/[^0-9]/g, '')}`}
                className="contact-info-link"
              >
                <div className="info-card">
                  <img
                    src="https://vmgnext.com/wp-content/uploads/2025/06/Vector-1.png"
                    alt="phone icon"
                    className="info-icon"
                  />
                  <h3 className="info-title">Call Estimating</h3>
                  <p className="info-para">
                    <strong>{settings.phone}</strong> — Direct estimating desk line.
                  </p>
                </div>
              </a>
            </div>
            <div className="col-lg-4">
              <a
                href="https://maps.app.goo.gl/WrMaTfr4mdUvjJBJA"
                className="contact-info-link"
                target="_blank"
                rel="noreferrer"
              >
                <div className="info-card">
                  <img
                    src="https://vmgnext.com/wp-content/uploads/2025/06/icon.png"
                    alt="location icon"
                    className="info-icon"
                  />
                  <h3 className="info-title">Visit Us</h3>
                  <p className="info-para">
                    Visit our office and experience the VMG NeXT culture.
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 3. CONTACT FORM */}
      <div className="section-contact-form">
        <div className="container">
          <div className="row">
            <div className="col-xl-6">
              <div className="contact-form-wrapper">
                <img
                  src="https://vmgnext.com/wp-content/uploads/2025/10/Contact.png"
                  alt="A VMG NeXT project manager ready to discuss your construction project in Utah"
                  className="contact-form-photo"
                />
              </div>
            </div>
            <div className="col-xl-6">
              <div className="contact-form-wrapper">
                <h3 className="home-form-title">Let’s Start Building Together</h3>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {['Tilt-Up', 'Commercial Construction', 'Slabs', 'Water Treatment', 'High-End Homes'].map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        setService(topic);
                        setSubmitted(false);
                      }}
                      className={`vmg-contact-topic-chip ${service === topic ? 'active' : ''}`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
                {submitted && (
                  <div className="vmg-contact-success-alert mb-3">
                    <i className="fa-solid fa-circle-check"></i>
                    <span>Thank you! Your inquiry was dispatched to our Utah Estimating Desk.</span>
                  </div>
                )}
                <div className="wpcf7 no-js" lang="en-US" dir="ltr">
                  <form onSubmit={handleSubmit} className="wpcf7-form init" aria-label="Contact form">
                    <div className="form-wrapper">
                      <div className="row">
                        <div className="col-12">
                          <p>
                            <label>
                              Full Name{' '}
                              <span className="wpcf7-form-control-wrap">
                                <input
                                  size={40}
                                  maxLength={400}
                                  className="wpcf7-form-control wpcf7-text wpcf7-validates-as-required"
                                  required
                                  placeholder="Wes Johnson"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                  type="text"
                                />
                              </span>
                            </label>
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6">
                          <p>
                            <label>
                              Email
                              <span className="wpcf7-form-control-wrap">
                                <input
                                  size={40}
                                  maxLength={400}
                                  className="wpcf7-form-control wpcf7-email wpcf7-validates-as-required wpcf7-text"
                                  required
                                  placeholder="Wesjohnson@gmail.com"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  type="email"
                                />
                              </span>
                            </label>
                          </p>
                        </div>
                        <div className="col-md-6">
                          <p>
                            <label>
                              Phone
                              <span className="wpcf7-form-control-wrap">
                                <input
                                  size={40}
                                  maxLength={400}
                                  className="wpcf7-form-control wpcf7-tel wpcf7-validates-as-required wpcf7-text"
                                  required
                                  placeholder="+1 (123) 456-7891"
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value)}
                                  type="tel"
                                />
                              </span>
                            </label>
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-12">
                          <p>
                            <label>
                              Service
                              <span className="wpcf7-form-control-wrap">
                                <select
                                  className="wpcf7-form-control wpcf7-select wpcf7-validates-as-required"
                                  value={service}
                                  onChange={(e) => setService(e.target.value)}
                                >
                                  <option value="">Select Service</option>
                                  <option value="Tilt-Up">Tilt-Up</option>
                                  <option value="Water Treatment">Water Treatment</option>
                                  <option value="Slabs">Slabs</option>
                                  <option value="Educational Facilities">
                                    Educational Facilities
                                  </option>
                                  <option value="Commercial Construction">
                                    Commercial Construction
                                  </option>
                                  <option value="High-End Homes">High-End Homes</option>
                                </select>
                              </span>
                            </label>
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-12">
                          <p>
                            <label>
                              Message
                              <span className="wpcf7-form-control-wrap">
                                <textarea
                                  cols={40}
                                  rows={10}
                                  maxLength={2000}
                                  className="wpcf7-form-control wpcf7-textarea"
                                  value={message}
                                  onChange={(e) => setMessage(e.target.value)}
                                />
                              </span>
                            </label>
                          </p>
                        </div>
                      </div>
                      <div className="form-bottom">
                        <div className="form-radio-section">
                          <p>
                            <span className="wpcf7-form-control-wrap">
                              <span className="wpcf7-form-control wpcf7-checkbox">
                                <span className="wpcf7-list-item first last">
                                  <label>
                                    <input
                                      type="checkbox"
                                      checked={agreed}
                                      onChange={(e) => setAgreed(e.target.checked)}
                                    />
                                    <span className="wpcf7-list-item-label">
                                      I have read and agree to your Privacy Policy and Terms of Use.
                                    </span>
                                  </label>
                                </span>
                              </span>
                            </span>
                          </p>
                        </div>
                        <div className="form-submission">
                          <div className="btn-wrapper">
                            <p>
                              <button type="submit" className="global-btn">
                                <span className="btn-text-wrapper">
                                  <span className="btn-text">Schedule a call</span>
                                </span>
                              </button>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. LEAFLET MAP */}
      <ContactMapSection />
    </div>
  );
}

/* ============================================================================
   10. PRIVACY POLICY & TERMS OF USE PAGES
   ============================================================================ */
export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const { settings } = useVmg();
  const isPrivacy = type === 'privacy';

  return (
    <div style={{ backgroundColor: '#ffffff', padding: '100px 0', color: '#181818' }}>
      <div className="container" style={{ maxWidth: '880px' }}>
        <div className="home-about-wrapper">
          <p className="home-about">LEGAL</p>
        </div>
        <h1 className="home-about-title">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
        </h1>
        <p style={{ fontSize: '16px', lineHeight: 1.8, color: '#444', marginTop: '24px' }}>
          {isPrivacy
            ? `At ${settings.companyName}, located at ${settings.address}, we respect your privacy and are committed to protecting any personal and project information you share with us through our website, consultation forms, and estimating portal.`
            : `Welcome to ${settings.companyName}. By accessing or using our website, portfolio, and project estimating forms, you agree to comply with and be bound by the following Terms of Use.`}
        </p>
        <p style={{ fontSize: '16px', lineHeight: 1.8, color: '#444', marginTop: '16px' }}>
          For any questions regarding this policy, please contact us at{' '}
          <a href={`mailto:${settings.emailGeneral}`} style={{ color: '#E70000' }}>
            {settings.emailGeneral}
          </a>{' '}
          or call {settings.phone}.
        </p>
      </div>
    </div>
  );
}
