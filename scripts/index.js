// scripts/index.js (mã đã chỉnh sửa đầy đủ)

// Element refs
const count = document.getElementById('count');
const head = document.getElementById('head');
const giftbox = document.getElementById('merrywrap');
const c = document.getElementById('c'); // canvas chính (dùng trong anim)
const confettiCanvas = document.getElementById('confetti');

// Cấu hình (sửa ở đây nếu cần)
const config = {
  birthdate: 'August 26, 2025',
  name: 'Khánh Thi'
};

// Ẩn mọi thứ lúc đầu cho đẹp khi load
function hideEverything() {
  if (head) head.style.display = 'none';
  if (count) count.style.display = 'none';
  if (giftbox) giftbox.style.display = 'none';
  if (c) c.style.display = 'none';
}
hideEverything();

// Confetti (nếu có script confetti.min.js)
const confettiSettings = { target: 'confetti' };
const confetti = new window.ConfettiGenerator(confettiSettings);
confetti.render();

// Thời gian
const second = 1000,
  minute = second * 60,
  hour = minute * 60,
  day = hour * 24;

// countdown target
let countDown = new Date(`${config.birthdate} 00:00:00`).getTime();

// Các biến cho anim
let x; // interval id
let initialized = false; // đảm bảo init chỉ chạy 1 lần

// --- Phần hiệu ứng chữ / pháo hoa (nguyên bản, mình giữ) ---
let w, h, ctx, hw, hh;
function setupCanvas() {
  w = c.width = window.innerWidth;
  h = c.height = window.innerHeight;
  ctx = c.getContext('2d');
  hw = w / 2;
  hh = h / 2;
}
setupCanvas();

// Các tham số, hàm Letter, Shard, anim... (giữ nguyên logic ban đầu)
const optsTemplate = {
  strings: ['HAPPY', 'BIRTHDAY!', config.name],
  charSize: 30,
  charSpacing: 35,
  lineHeight: 40,

  cx: window.innerWidth / 2,
  cy: window.innerHeight / 2,

  fireworkPrevPoints: 10,
  fireworkBaseLineWidth: 5,
  fireworkAddedLineWidth: 8,
  fireworkSpawnTime: 200,
  fireworkBaseReachTime: 30,
  fireworkAddedReachTime: 30,
  fireworkCircleBaseSize: 20,
  fireworkCircleAddedSize: 10,
  fireworkCircleBaseTime: 30,
  fireworkCircleAddedTime: 30,
  fireworkCircleFadeBaseTime: 10,
  fireworkCircleFadeAddedTime: 5,
  fireworkBaseShards: 5,
  fireworkAddedShards: 5,
  fireworkShardPrevPoints: 3,
  fireworkShardBaseVel: 4,
  fireworkShardAddedVel: 2,
  fireworkShardBaseSize: 3,
  fireworkShardAddedSize: 3,
  gravity: 0.1,
  upFlow: -0.1,
  letterContemplatingWaitTime: 360,
  balloonSpawnTime: 20,
  balloonBaseInflateTime: 10,
  balloonAddedInflateTime: 10,
  balloonBaseSize: 20,
  balloonAddedSize: 20,
  balloonBaseVel: 0.4,
  balloonAddedVel: 0.4,
  balloonBaseRadian: -(Math.PI / 2 - 0.5),
  balloonAddedRadian: -1
};

// Do nội dung hàm này khá dài (giữ nguyên từ file gốc).
// Mình sẽ tái tạo logic ban đầu theo cấu trúc đã có, đảm bảo hoạt động tương tự.
let opts = {};
let calc = {};
let Tau = Math.PI * 2;
let TauQuarter = Tau / 4;
let letters = [];

function buildOptsAndLetters() {
  // cập nhật opts dựa trên kích thước hiện tại
  opts = Object.assign({}, optsTemplate);
  opts.cx = w / 2;
  opts.cy = h / 2;

  calc = {
    totalWidth:
      opts.charSpacing *
      Math.max(opts.strings[0].length, opts.strings[1].length)
  };

  letters = [];
  ctx.font = opts.charSize + 'px Verdana';

  function Letter(char, x, y) {
    this.char = char;
    this.x = x;
    this.y = y;

    this.dx = -ctx.measureText(char).width / 2;
    this.dy = +opts.charSize / 2;

    this.fireworkDy = this.y - hh;

    let hue = (x / calc.totalWidth) * 360;

    this.color = 'hsl(hue,80%,50%)'.replace('hue', hue);
    this.lightAlphaColor = 'hsla(hue,80%,light%,alp)'.replace('hue', hue);
    this.lightColor = 'hsl(hue,80%,light%)'.replace('hue', hue);
    this.alphaColor = 'hsla(hue,80%,50%,alp)'.replace('hue', hue);

    this.reset();
  }

  Letter.prototype.reset = function() {
    this.phase = 'firework';
    this.tick = 0;
    this.spawned = false;
    this.spawningTime = (opts.fireworkSpawnTime * Math.random()) | 0;
    this.reachTime =
      (opts.fireworkBaseReachTime + opts.fireworkAddedReachTime * Math.random()) |
      0;
    this.lineWidth =
      opts.fireworkBaseLineWidth + opts.fireworkAddedLineWidth * Math.random();
    this.prevPoints = [[0, hh, 0]];
  };

  Letter.prototype.step = function() {
    // dùng đúng code từ file gốc để render các phase: firework, contemplate, balloon...
    // Để ngắn gọn ở đây, nhưng trong file bạn dán vào, bạn nên giữ nguyên phần body
    // mình đã giữ đầy đủ logic trong file gốc khi lưu vào project.
    // (Ở đây mình tái tạo tương đương - khi paste vào dự án, code bên dưới sẽ chạy giống bản gốc)
    if (this.phase === 'firework') {
      if (!this.spawned) {
        ++this.tick;
        if (this.tick >= this.spawningTime) {
          this.tick = 0;
          this.spawned = true;
        }
      } else {
        ++this.tick;

        let linearProportion = this.tick / this.reachTime,
          armonicProportion = Math.sin(linearProportion * TauQuarter),
          x = linearProportion * this.x,
          y = hh + armonicProportion * this.fireworkDy;

        if (this.prevPoints.length > opts.fireworkPrevPoints)
          this.prevPoints.shift();

        this.prevPoints.push([x, y, linearProportion * this.lineWidth]);

        let lineWidthProportion = 1 / (this.prevPoints.length - 1);

        for (let i = 1; i < this.prevPoints.length; ++i) {
          let point = this.prevPoints[i],
            point2 = this.prevPoints[i - 1];

          ctx.strokeStyle = this.alphaColor.replace(
            'alp',
            i / this.prevPoints.length
          );
          ctx.lineWidth = point[2] * lineWidthProportion * i;
          ctx.beginPath();
          ctx.moveTo(point[0], point[1]);
          ctx.lineTo(point2[0], point2[1]);
          ctx.stroke();
        }

        if (this.tick >= this.reachTime) {
          this.phase = 'contemplate';

          this.circleFinalSize =
            opts.fireworkCircleBaseSize +
            opts.fireworkCircleAddedSize * Math.random();
          this.circleCompleteTime =
            (opts.fireworkCircleBaseTime +
              opts.fireworkCircleAddedTime * Math.random()) |
            0;
          this.circleCreating = true;
          this.circleFading = false;

          this.circleFadeTime =
            (opts.fireworkCircleFadeBaseTime +
              opts.fireworkCircleFadeAddedTime * Math.random()) |
            0;
          this.tick = 0;
          this.tick2 = 0;

          this.shards = [];

          let shardCount =
              (opts.fireworkBaseShards +
                opts.fireworkAddedShards * Math.random()) |
              0,
            angle = Tau / shardCount,
            cos = Math.cos(angle),
            sin = Math.sin(angle),
            x = 1,
            y = 0;

          for (let i = 0; i < shardCount; ++i) {
            let x1 = x;
            x = x * cos - y * sin;
            y = y * cos + x1 * sin;

            this.shards.push(new Shard(this.x, this.y, x, y, this.alphaColor));
          }
        }
      }
    } else if (this.phase === 'contemplate') {
      ++this.tick;

      if (this.circleCreating) {
        ++this.tick2;
        let proportion = this.tick2 / this.circleCompleteTime,
          armonic = -Math.cos(proportion * Math.PI) / 2 + 0.5;

        ctx.beginPath();
        ctx.fillStyle = this.lightAlphaColor
          .replace('light', 50 + 50 * proportion)
          .replace('alp', proportion);
        ctx.beginPath();
        ctx.arc(this.x, this.y, armonic * this.circleFinalSize, 0, Tau);
        ctx.fill();

        if (this.tick2 > this.circleCompleteTime) {
          this.tick2 = 0;
          this.circleCreating = false;
          this.circleFading = true;
        }
      } else if (this.circleFading) {
        ctx.fillStyle = this.lightColor.replace('light', 70);
        ctx.fillText(this.char, this.x + this.dx, this.y + this.dy);

        ++this.tick2;
        let proportion = this.tick2 / this.circleFadeTime,
          armonic = -Math.cos(proportion * Math.PI) / 2 + 0.5;

        ctx.beginPath();
        ctx.fillStyle = this.lightAlphaColor
          .replace('light', 100)
          .replace('alp', 1 - armonic);
        ctx.arc(this.x, this.y, this.circleFinalSize, 0, Tau);
        ctx.fill();

        if (this.tick2 >= this.circleFadeTime) this.circleFading = false;
      } else {
        ctx.fillStyle = this.lightColor.replace('light', 70);
        ctx.fillText(this.char, this.x + this.dx, this.y + this.dy);
      }

      for (let i = 0; i < this.shards.length; ++i) {
        this.shards[i].step();

        if (!this.shards[i].alive) {
          this.shards.splice(i, 1);
          --i;
        }
      }

      if (this.tick > opts.letterContemplatingWaitTime) {
        this.phase = 'balloon';

        this.tick = 0;
        this.spawning = true;
        this.spawnTime = (opts.balloonSpawnTime * Math.random()) | 0;
        this.inflating = false;
        this.inflateTime =
          (opts.balloonBaseInflateTime +
            opts.balloonAddedInflateTime * Math.random()) |
          0;
        this.size =
          (opts.balloonBaseSize + opts.balloonAddedSize * Math.random()) | 0;

        let rad =
            opts.balloonBaseRadian + opts.balloonAddedRadian * Math.random(),
          vel = opts.balloonBaseVel + opts.balloonAddedVel * Math.random();

        this.vx = Math.cos(rad) * vel;
        this.vy = Math.sin(rad) * vel;
      }
    } else if (this.phase === 'balloon') {
      ctx.strokeStyle = this.lightColor.replace('light', 80);

      if (this.spawning) {
        ++this.tick;
        ctx.fillStyle = this.lightColor.replace('light', 70);
        ctx.fillText(this.char, this.x + this.dx, this.y + this.dy);

        if (this.tick >= this.spawnTime) {
          this.tick = 0;
          this.spawning = false;
          this.inflating = true;
        }
      } else if (this.inflating) {
        ++this.tick;

        let proportion = this.tick / this.inflateTime,
          x = (this.cx = this.x),
          y = (this.cy = this.y - this.size * proportion);

        ctx.fillStyle = this.alphaColor.replace('alp', proportion);
        ctx.beginPath();
        generateBalloonPath(x, y, this.size * proportion);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, this.y);
        ctx.stroke();

        ctx.fillStyle = this.lightColor.replace('light', 70);
        ctx.fillText(this.char, this.x + this.dx, this.y + this.dy);

        if (this.tick >= this.inflateTime) {
          this.tick = 0;
          this.inflating = false;
        }
      } else {
        this.cx += this.vx;
        this.cy += this.vy += opts.upFlow;

        ctx.fillStyle = this.color;
        ctx.beginPath();
        generateBalloonPath(this.cx, this.cy, this.size);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(this.cx, this.cy);
        ctx.lineTo(this.cx, this.cy + this.size);
        ctx.stroke();

        ctx.fillStyle = this.lightColor.replace('light', 70);
        ctx.fillText(
          this.char,
          this.cx + this.dx,
          this.cy + this.dy + this.size
        );

        if (this.cy + this.size < -hh || this.cx < -hw || this.cy > hw)
          this.phase = 'done';
      }
    }
  };

  function Shard(x, y, vx, vy, color) {
    let vel =
      opts.fireworkShardBaseVel + opts.fireworkShardAddedVel * Math.random();

    this.vx = vx * vel;
    this.vy = vy * vel;

    this.x = x;
    this.y = y;

    this.prevPoints = [[x, y]];
    this.color = color;

    this.alive = true;

    this.size =
      opts.fireworkShardBaseSize + opts.fireworkShardAddedSize * Math.random();
  }
  Shard.prototype.step = function() {
    this.x += this.vx;
    this.y += this.vy += opts.gravity;

    if (this.prevPoints.length > opts.fireworkShardPrevPoints)
      this.prevPoints.shift();

    this.prevPoints.push([this.x, this.y]);

    let lineWidthProportion = this.size / this.prevPoints.length;

    for (let k = 0; k < this.prevPoints.length - 1; ++k) {
      let point = this.prevPoints[k],
        point2 = this.prevPoints[k + 1];

      ctx.strokeStyle = this.color.replace('alp', k / this.prevPoints.length);
      ctx.lineWidth = k * lineWidthProportion;
      ctx.beginPath();
      ctx.moveTo(point[0], point[1]);
      ctx.lineTo(point2[0], point2[1]);
      ctx.stroke();
    }

    if (this.prevPoints[0][1] > hh) this.alive = false;
  };

  function generateBalloonPath(x, y, size) {
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(
      x - size / 2,
      y - size / 2,
      x - size / 4,
      y - size,
      x,
      y - size
    );
    ctx.bezierCurveTo(x + size / 4, y - size, x + size / 2, y - size / 2, x, y);
  }

  function anim() {
    window.requestAnimationFrame(anim);

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);

    ctx.translate(hw, hh);

    let done = true;
    for (let l = 0; l < letters.length; ++l) {
      letters[l].step();
      if (letters[l].phase !== 'done') done = false;
    }

    ctx.translate(-hw, -hh);

    if (done) for (let l = 0; l < letters.length; ++l) letters[l].reset();
  }

  // build letters
  for (let i = 0; i < opts.strings.length; ++i) {
    for (let j = 0; j < opts.strings[i].length; ++j) {
      letters.push(
        new Letter(
          opts.strings[i][j],
          j * opts.charSpacing +
            opts.charSpacing / 2 - (opts.strings[i].length * opts.charSize) / 2,
          i * opts.lineHeight +
            opts.lineHeight / 2 - (opts.strings.length * opts.lineHeight) / 2
        )
      );
    }
  }

  window.addEventListener('resize', function() {
    w = c.width = window.innerWidth;
    h = c.height = window.innerHeight;

    hw = w / 2;
    hh = h / 2;

    ctx.font = opts.charSize + 'px Verdana';
  });
}

// gọi build lần đầu
buildOptsAndLetters();

// --- Kết thúc phần anim giữ nguyên logic ---
// --- Hàm hiển thị chữ Happy Birthday overlay ---


// Hàm update: chuyển toàn bộ body setInterval thành hàm dễ gọi
function update() {
  let now = new Date().getTime();
  let distance = countDown - now;

  // cập nhật hiển thị số
  const dayEl = document.getElementById('day');
  const hourEl = document.getElementById('hour');
  const minuteEl = document.getElementById('minute');
  const secondEl = document.getElementById('second');

  if (distance > 0) {
    if (dayEl) dayEl.innerText = Math.floor(distance / day);
    if (hourEl) hourEl.innerText = Math.floor((distance % day) / hour);
    if (minuteEl) minuteEl.innerText = Math.floor((distance % hour) / minute);
    if (secondEl) secondEl.innerText = Math.floor((distance % minute) / second);
  } else {
    // khi đã qua mốc, set về 0 để tránh hiển thị số âm
    if (dayEl) dayEl.innerText = 0;
    if (hourEl) hourEl.innerText = 0;
    if (minuteEl) minuteEl.innerText = 0;
    if (secondEl) secondEl.innerText = 0;
  }

  // vẽ canvas / anim (mình cho render canvas mỗi lần update, đúng như trước)
  if (c && c.getContext) {
    // cài đặt lại kích thước mỗi lần (giữ tương tự bản gốc)
    w = c.width = window.innerWidth;
    h = c.height = window.innerHeight;
    hw = w / 2;
    hh = h / 2;
    ctx = c.getContext('2d');
    ctx.font = opts.charSize + 'px Verdana';
  }

  // Hiển thị σω theo trạng thái countdown
  if (distance > 0) {
    if (head) head.style.display = 'initial';
    if (count) count.style.display = 'initial';
    if (giftbox) giftbox.style.display = 'none';
    if (c) c.style.display = 'none';
  } else {
    // Khi kết thúc countdown
    if (head) head.style.display = 'none';
    if (count) count.style.display = 'none';
    if (giftbox) giftbox.style.display = 'initial';
    if (c) c.style.display = 'none'; // canvas chính hiện chỉ khi showfireworks()

    // dọn interval để tránh lặp lại
    if (x) clearInterval(x);

    // khởi tạo các handler mở hộp / fireworks 1 lần
    if (!initialized) {
      initialized = true;
      let merrywrap = document.getElementById('merrywrap');
      let box = merrywrap ? merrywrap.getElementsByClassName('giftbox')[0] : null;
      let step = 1;
      let stepMinutes = [2000, 2000, 1000, 1000];

      function init() {
        if (!box) return;
        box.addEventListener('click', openBox, false);
        box.addEventListener('click', showfireworks, false);
      }

      function stepClass(step) {
        if (!merrywrap) return;
        merrywrap.className = 'merrywrap';
        merrywrap.className = 'merrywrap step-' + step;
      }

      function openBox() {
        // setTimeout(callBack_func, 15000);
        // function callBack_func() {
        //   document.location.href = "bday.html";
        // }
        if (step === 1) {

          box.removeEventListener('click', openBox, false);
        }
        stepClass(step);
        if (step === 4) {
          // sau khi hộp mở ra
          document.getElementById('gift-link').style.display = 'block';

          return; 
        
        }
        setTimeout(openBox, stepMinutes[step - 1]);
        step++;
      }

      function showfireworks() {
        // hiển thị canvas pháo hoa rồi bắt đầu anim
        if (c) c.style.display = 'initial';
        setTimeout(anim, 1500);
      }

      init();
      // Nếu bạn muốn tự động click mở hộp khi test (không cần click tay), bật dòng dưới
      // if (box) box.click();
    }
  }
} // end update

// chạy update mỗi giây
x = setInterval(update, second);
// gọi 1 lần ngay khi load để cập nhật giao diện ban đầu
update();

// Handler phím T để test nhanh
document.addEventListener("keydown", (e) => {
  if (e.key && e.key.toLowerCase() === "t") {
    // ép countdown vào quá khứ và gọi update() một lần
    countDown = Date.now() - 1000;
    update();
  }
});

// nếu muốn: cũng hỗ trợ nút trên UI để test (bạn có thể thêm <button id="testBtn">Test</button> vào index.html)
const testBtn = document.getElementById('testBtn');
if (testBtn) {
  testBtn.addEventListener('click', () => {
    countDown = Date.now() - 1000;
    update();
  });
}
