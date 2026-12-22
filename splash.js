
(function(){
try{

    const stage = document.getElementById('sp_stage');
    const birdsZone = document.getElementById('sp_birdsZone');
    const birdsLayer = document.getElementById('sp_birdsLayer');
    const rippleRings = document.querySelectorAll('.ripple-ring');
    const outroLayer = document.getElementById('sp_outroLayer');
    const outroTitle = document.getElementById('sp_outroTitle');
    const outroLine = document.getElementById('sp_outroLine');
    const outroSub = document.getElementById('sp_outroSub');
    const replayBtn = document.getElementById('sp_replayBtn');

    /**
     * Minimalist flock hierarchy:
     * 1 larger, darkest ink LEADER bird + 6 smaller, lighter-ink trailing birds
     * in an organic diagonal formation.
     */
    const FLOCK = [
      // Leader bird (clear visual focal point)
      { isLeader: true,  rx: 0.52, ry: 0.34, size: 50, color: '#141413', delay: 0.00, driftX: 52,  dur: 1.90, endScale: 1.18, idle: 2.1, flap: 0.38 },
      // Trailing supporting birds (decreasing size & ink density)
      { isLeader: false, rx: 0.34, ry: 0.54, size: 28, color: '#333333', delay: 0.14, driftX: 18,  dur: 2.02, endScale: 1.12, idle: 2.3, flap: 0.42 },
      { isLeader: false, rx: 0.68, ry: 0.50, size: 24, color: '#444444', delay: 0.18, driftX: 78,  dur: 2.05, endScale: 1.10, idle: 2.2, flap: 0.44 },
      { isLeader: false, rx: 0.22, ry: 0.70, size: 20, color: '#555555', delay: 0.26, driftX: -14, dur: 2.12, endScale: 1.06, idle: 2.5, flap: 0.46 },
      { isLeader: false, rx: 0.50, ry: 0.72, size: 17, color: '#6b6b6b', delay: 0.32, driftX: 46,  dur: 2.15, endScale: 1.05, idle: 2.4, flap: 0.48 },
      { isLeader: false, rx: 0.80, ry: 0.68, size: 16, color: '#777777', delay: 0.36, driftX: 108, dur: 2.18, endScale: 1.04, idle: 2.6, flap: 0.49 },
      { isLeader: false, rx: 0.14, ry: 0.84, size: 12, color: '#999999', delay: 0.44, driftX: -40, dur: 2.25, endScale: 1.00, idle: 2.7, flap: 0.52 }
    ];

    let birdNodes = [];
    let timers = [];

    function schedule(fn, ms) {
      const id = setTimeout(fn, ms);
      timers.push(id);
      return id;
    }

    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }

    /**
     * Single-stroke minimalist Eastern ink silhouette SVG for flying birds.
     * Clean, sweeping curved wings with subtle central body/head dip.
     */
    function createBirdSVG(color, isLeader) {
      const strokeWidth = isLeader ? '0' : '0';
      return `
        <svg viewBox="0 0 80 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            class="bird-silhouette"
            d="M2 21 C16 4, 31 5, 40 19 C49 5, 64 4, 78 21 C65 11, 51 12, 40 24.5 C29 12, 15 11, 2 21 Z"
            fill="${color}"
            stroke-width="${strokeWidth}"
          />
        </svg>
      `;
    }

    /**
     * Mount birds strictly inside the bounds of birdsZone inside the calendar card.
     */
    function mountBirds() {
      birdsLayer.innerHTML = '';
      birdNodes = [];
      const rect = birdsZone.getBoundingClientRect();

      FLOCK.forEach((cfg) => {
        const el = document.createElement('div');
        el.className = 'bird';
        const height = cfg.size * 0.45;
        el.style.width = `${cfg.size}px`;
        el.style.height = `${height}px`;
        el.style.setProperty('--idle-dur', `${cfg.idle}s`);
        el.style.setProperty('--flap-dur', `${cfg.flap}s`);

        const startX = rect.left + rect.width * cfg.rx - cfg.size / 2;
        const startY = rect.top + rect.height * cfg.ry - height / 2;

        el.style.left = `${startX}px`;
        el.style.top = `${startY}px`;
        el.style.opacity = '1';
        el.style.transform = 'translate3d(0, 0, 0) scale(1)';
        el.innerHTML = createBirdSVG(cfg.color, cfg.isLeader);

        birdsLayer.appendChild(el);
        birdNodes.push({ el, cfg, startX, startY });
      });
    }

    function resetTimeline() {
      clearTimers();
      stage.classList.remove('act-zoom');

      rippleRings.forEach((ring) => {
        ring.classList.remove('animate');
        void ring.offsetWidth;
      });
      outroLayer.classList.remove('visible');
      outroTitle.classList.remove('visible');
      outroLine.classList.remove('visible');
      outroSub.classList.remove('visible');
      replayBtn.classList.remove('visible');

      requestAnimationFrame(() => {
        mountBirds();
      });
    }

    function startSequence() {
      resetTimeline();

      // Act 2 (2.6s - 4.0s): Smooth camera push-in to bird area, fade calendar out
      schedule(() => {
        stage.classList.add('act-zoom');

        birdNodes.forEach(({ el, cfg }) => {
          const shiftX = (0.52 - cfg.rx) * 14;
          const shiftY = (0.34 - cfg.ry) * 12 - 12;
          const focusScale = cfg.isLeader ? 1.32 : 1.15;
          el.style.transition = 'transform 1.35s cubic-bezier(0.22, 1, 0.36, 1)';
          el.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) scale(${focusScale})`;
        });
      }, 2600);

      // Act 3 (4.0s - 6.2s): Leader lifts off first, flock glides diagonally off the top
      schedule(() => {
        const vh = window.innerHeight;

        birdNodes.forEach(({ el, cfg, startY }) => {
          el.classList.add('is-flying');
          const travelY = -(startY + vh * 0.22 + 120);
          el.style.transition = `transform ${cfg.dur}s cubic-bezier(0.36, 0.04, 0.56, 0.96) ${cfg.delay}s, opacity 0.6s ease ${cfg.delay + cfg.dur * 0.72}s`;
          el.style.transform = `translate3d(${cfg.driftX}px, ${travelY}px, 0) scale(${cfg.endScale}) rotate(5deg)`;
          el.style.opacity = '0';
        });
      }, 4000);

      // Act 3b (4.55s): Leader delicately touches the water surface -> concentric ripples
      schedule(() => {
        const cx = window.innerWidth * 0.51;
        const cy = window.innerHeight * 0.49;
        rippleRings.forEach((ring) => {
          ring.style.left = `${cx}px`;
          ring.style.top = `${cy}px`;
          ring.classList.add('animate');
        });
      }, 4550);

      // Act 4 (6.0s - end): Final "Day by Day" reveal + serene subtitle
      schedule(() => {
        outroLayer.classList.add('visible');
        requestAnimationFrame(() => {
          outroTitle.classList.add('visible');
        });

        schedule(() => {
          outroLine.classList.add('visible');
        }, 380);

        schedule(() => {
          outroSub.classList.add('visible');
        }, 640);

        schedule(() => {
          replayBtn.classList.add('visible');
        }, 1150);
      }, 6000);
    }

    
  var ov=document.getElementById('splash'),doneT=0,active=false;
  var playId=0;function stop(){playId++;clearTimers();clearTimeout(doneT);active=false;ov.classList.add('out');setTimeout(function(){if(!active)ov.hidden=true;},700);}
  function play(){
    try{
      var seq=++playId;clearTimers();clearTimeout(doneT);active=true;ov.classList.remove('out');ov.hidden=false;void ov.offsetWidth;
      requestAnimationFrame(function(){requestAnimationFrame(function(){if(seq!==playId||!active)return;try{startSequence();}catch(e){stop();return;}clearTimeout(doneT);doneT=setTimeout(stop,9200);});});
    }catch(e){stop();}
  }
  document.getElementById('splashSkip').addEventListener('click',stop);
  window.__splash={play:play,stop:stop};
  var off=false;try{var d0=JSON.parse(localStorage.getItem('migratory_letters_v1')||'{}');off=!!d0&&d0.splash===false;}catch(e){}
  if(off)ov.hidden=true;else play();
}catch(e){var o=document.getElementById("splash");if(o)o.hidden=true;}
})();
