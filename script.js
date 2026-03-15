/* ═══════════════════════════════════════════════════════════════
   unigate.sh — Minimal interactive logic
   ═══════════════════════════════════════════════════════════════ */

(function() {
  'use strict';

  // Run immediately when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    initTheme();
    initTerminal();
    initCopy();
  }

  /* ── Theme ────────────────────────────────────────────────── */
  function initTheme() {
    var btn = document.getElementById('themeToggle');
    var html = document.documentElement;
    var saved = localStorage.getItem('ug-theme') || 'dark';
    html.setAttribute('data-theme', saved);
    btn.textContent = saved === 'dark' ? '◐' : '◑';

    btn.addEventListener('click', function() {
      var current = html.getAttribute('data-theme');
      var next = current === 'dark' ? 'cursor' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('ug-theme', next);
      btn.textContent = next === 'dark' ? '◐' : '◑';
    });
  }

  /* ── Terminal Typing Animation ────────────────────────────── */
  function initTerminal() {
    var steps = [
      {
        cmd: 'ug quickstart',
        cmdEl: 'tc1', caretEl: 'cr1', outEl: 'to1',
        output: [
          '  <span class="term-success">✓</span> Welcome to UniGateway quickstart!',
          '  Provider: <span class="term-highlight">OpenClaw</span>',
          '  Mode: <span class="term-highlight">default</span> → deepseek-chat',
          '  Done! Created mode: default.',
          '  Start: <span class="term-highlight">ug serve</span>'
        ]
      },
      {
        cmd: 'ug integrations --tool openclaw',
        lineEl: 'tl2', cmdEl: 'tc2', caretEl: 'cr2', outEl: 'to2',
        output: [
          '  Add to ~/.openclaw/openclaw.json:',
          '  <span class="term-highlight">{ "baseUrl": "http://127.0.0.1:3210/v1" }</span>'
        ]
      }
    ];

    var delay = 800;
    for (var i = 0; i < steps.length; i++) {
      delay = typeStep(steps[i], delay);
    }
  }

  function typeStep(step, delay) {
    var speed = 60;

    // show line if hidden (for the second command)
    if (step.lineEl) {
      setTimeout(function() {
        var el = document.getElementById(step.lineEl);
        if (el) el.classList.remove('hidden');
      }, delay);
      delay += 200;
    }

    // type each character
    var chars = step.cmd.split('');
    for (var i = 0; i < chars.length; i++) {
      (function(idx) {
        setTimeout(function() {
          var el = document.getElementById(step.cmdEl);
          if (el) el.textContent += chars[idx];
        }, delay + idx * speed);
      })(i);
    }
    delay += chars.length * speed + 400;

    // hide caret after typing done
    setTimeout(function() {
      var c = document.getElementById(step.caretEl);
      if (c) c.style.display = 'none';
    }, delay);
    delay += 50;

    // show output lines one by one
    for (var j = 0; j < step.output.length; j++) {
      (function(idx, line) {
        setTimeout(function() {
          var out = document.getElementById(step.outEl);
          if (!out) return;
          var div = document.createElement('div');
          div.innerHTML = line;
          div.style.opacity = '0';
          div.style.transform = 'translateX(-6px)';
          div.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          out.appendChild(div);
          // trigger animation on next frame
          setTimeout(function() {
            div.style.opacity = '1';
            div.style.transform = 'translateX(0)';
          }, 20);
        }, delay + idx * 280);
      })(j, step.output[j]);
    }
    delay += step.output.length * 280 + 500;

    return delay;
  }

  /* ── Copy Button ──────────────────────────────────────────── */
  function initCopy() {
    var buttons = document.querySelectorAll('.copy-btn');
    for (var i = 0; i < buttons.length; i++) {
      (function(btn) {
        btn.addEventListener('click', function() {
          var text = btn.getAttribute('data-copy');

          // try modern clipboard API
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function() {
              showCopied(btn);
            });
          } else {
            // fallback
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showCopied(btn);
          }
        });
      })(buttons[i]);
    }
  }

  function showCopied(btn) {
    var original = btn.textContent;
    btn.textContent = 'Copied!';
    btn.style.color = 'var(--accent)';
    setTimeout(function() {
      btn.textContent = original;
      btn.style.color = '';
    }, 1500);
  }

})();
