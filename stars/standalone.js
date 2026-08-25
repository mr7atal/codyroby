const LEVELS = [
    { title: 'Wake the Circuit', text: 'Guide Roby to the energy core. Build a program, then run it!', size: 5, start: { x: 0, y: 4 }, dir: 0, goal: { x: 3, y: 1 }, walls: [{ x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 3, y: 2 }], coins: [{ x: 0, y: 2 }, { x: 1, y: 1 }], par: 8 },
    { title: 'Laser Garden', text: 'Thread between the blockers and collect both data sparks.', size: 5, start: { x: 4, y: 4 }, dir: 3, goal: { x: 0, y: 1 }, walls: [{ x: 2, y: 4 }, { x: 2, y: 3 }, { x: 2, y: 1 }, { x: 3, y: 1 }], coins: [{ x: 4, y: 2 }, { x: 1, y: 2 }], par: 10 },
    { title: 'Moon Switchback', text: 'Watch Roby’s direction. Every turn changes the next forward move.', size: 6, start: { x: 0, y: 5 }, dir: 0, goal: { x: 5, y: 0 }, walls: [{ x: 1, y: 4 }, { x: 2, y: 4 }, { x: 4, y: 4 }, { x: 4, y: 3 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 3, y: 2 }], coins: [{ x: 0, y: 3 }, { x: 3, y: 3 }, { x: 5, y: 1 }], par: 18 },
    { title: 'Pixel Canyon', text: 'Find the cleanest route through the fractured circuit.', size: 6, start: { x: 5, y: 5 }, dir: 3, goal: { x: 0, y: 0 }, walls: [{ x: 3, y: 5 }, { x: 3, y: 4 }, { x: 1, y: 4 }, { x: 1, y: 3 }, { x: 3, y: 2 }, { x: 4, y: 2 }, { x: 1, y: 1 }], coins: [{ x: 5, y: 3 }, { x: 2, y: 3 }, { x: 0, y: 2 }], par: 15 },
    { title: 'Quantum Orchard', text: 'Harvest all three sparks before docking at the core.', size: 6, start: { x: 0, y: 0 }, dir: 1, goal: { x: 5, y: 5 }, walls: [{ x: 2, y: 0 }, { x: 2, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 4, y: 3 }, { x: 4, y: 4 }], coins: [{ x: 1, y: 1 }, { x: 3, y: 2 }, { x: 3, y: 5 }], par: 14 },
    { title: 'Neon Mastermind', text: 'The final circuit needs precise, efficient code. You’ve got this!', size: 6, start: { x: 0, y: 5 }, dir: 0, goal: { x: 5, y: 0 }, walls: [{ x: 1, y: 5 }, { x: 1, y: 4 }, { x: 3, y: 4 }, { x: 4, y: 4 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 4, y: 2 }, { x: 4, y: 1 }], coins: [{ x: 0, y: 3 }, { x: 3, y: 3 }, { x: 5, y: 1 }], par: 12 }
];
class GameState {
    level = 0;
    x = 0;
    y = 0;
    dir = 0;
    coins = new Set();
    constructor() { this.reset(); }
    get data() { return LEVELS[this.level]; }
    reset() { const l = this.data; this.x = l.start.x; this.y = l.start.y; this.dir = l.dir; this.coins.clear(); }
    step(c) { if (c === 'left')
        this.dir = (this.dir + 3) % 4;
    else if (c === 'right')
        this.dir = (this.dir + 1) % 4;
    else {
        const dx = [0, 1, 0, -1][this.dir], dy = [-1, 0, 1, 0][this.dir], nx = this.x + dx, ny = this.y + dy;
        if (nx < 0 || ny < 0 || nx >= this.data.size || ny >= this.data.size || this.data.walls.some(w => w.x === nx && w.y === ny))
            return false;
        this.x = nx;
        this.y = ny;
        const coin = this.data.coins.find(c => c.x === nx && c.y === ny);
        if (coin)
            this.coins.add(`${nx},${ny}`);
    } return true; }
    get won() { return this.x === this.data.goal.x && this.y === this.data.goal.y && this.coins.size === this.data.coins.length; }
}

const MAX_COMMANDS = 20;
const state = new GameState();
let program = [];
let running = false;
let totalStars = 0;
let soundOn = true;
const el = (id) => document.getElementById(id);
class CircuitScene extends Phaser.Scene {
    board;
    robot;
    tile = 80;
    ox = 0;
    oy = 0;
    constructor() { super('circuit'); }
    create() { this.cameras.main.setBackgroundColor('#0b0926'); this.drawBackdrop(); this.renderLevel(); this.scale.on('resize', () => this.renderLevel()); }
    drawBackdrop() { const g = this.add.graphics(); g.fillStyle(0x201856, .34).fillCircle(120, 90, 180).fillStyle(0x0d7496, .16).fillCircle(680, 520, 250); for (let i = 0; i < 60; i++) {
        const x = Phaser.Math.Between(0, 900), y = Phaser.Math.Between(0, 700), r = Phaser.Math.FloatBetween(.5, 2);
        g.fillStyle(0xffffff, Phaser.Math.FloatBetween(.08, .4)).fillCircle(x, y, r);
    } }
    renderLevel() { if (this.board)
        this.board.destroy(true); this.board = this.add.container(); const w = this.scale.width, h = this.scale.height, l = state.data; this.tile = Math.min((w - 80) / l.size, (h - 92) / l.size, 94); this.ox = (w - this.tile * l.size) / 2; this.oy = (h - this.tile * l.size) / 2 + 14; const g = this.add.graphics(); this.board.add(g); g.fillStyle(0x0a0821, .7).fillRoundedRect(this.ox - 25, this.oy - 25, this.tile * l.size + 50, this.tile * l.size + 50, 28); for (let y = 0; y < l.size; y++)
        for (let x = 0; x < l.size; x++)
            this.drawTile(g, x, y); l.walls.forEach(c => this.drawWall(c.x, c.y)); l.coins.forEach(c => { if (!state.coins.has(`${c.x},${c.y}`))
        this.drawCoin(c.x, c.y); }); this.drawGoal(l.goal.x, l.goal.y); this.drawRobot(); }
    center(x, y) { return { x: this.ox + x * this.tile + this.tile / 2, y: this.oy + y * this.tile + this.tile / 2 }; }
    drawTile(g, x, y) { const p = this.center(x, y), pad = 5; g.fillStyle((x + y) % 2 ? 0x191641 : 0x1d194c, 1).fillRoundedRect(p.x - this.tile / 2 + pad, p.y - this.tile / 2 + pad, this.tile - pad * 2, this.tile - pad * 2, 12); g.lineStyle(1, 0x7f78bd, .16).strokeRoundedRect(p.x - this.tile / 2 + pad, p.y - this.tile / 2 + pad, this.tile - pad * 2, this.tile - pad * 2, 12); g.fillStyle(0xffffff, .06).fillCircle(p.x, p.y, 2); }
    drawWall(x, y) { const p = this.center(x, y), s = this.tile * .58, g = this.add.graphics(); this.board.add(g); g.fillStyle(0x11102c, .7).fillEllipse(p.x, p.y + s * .36, s * .9, s * .28); g.fillStyle(0x492f7c).fillRoundedRect(p.x - s / 2, p.y - s / 2, s, s, 10); g.fillStyle(0x8c5eea).fillRoundedRect(p.x - s / 2 + 5, p.y - s / 2 + 5, s - 10, s * .22, 6); g.lineStyle(2, 0xb58aff, .5).strokeRoundedRect(p.x - s / 2, p.y - s / 2, s, s, 10); g.fillStyle(0xff5cc8, .85).fillCircle(p.x, p.y + 5, 4); }
    drawCoin(x, y) { const p = this.center(x, y), c = this.add.container(p.x, p.y); this.board.add(c); const glow = this.add.circle(0, 0, this.tile * .23, 0x32e6ff, .12), hex = this.add.star(0, 0, 6, this.tile * .13, this.tile * .22, 0x53edff, 1); hex.setStrokeStyle(2, 0xffffff, .8); c.add([glow, hex]); this.tweens.add({ targets: c, y: p.y - 7, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); this.tweens.add({ targets: hex, angle: 360, duration: 4000, repeat: -1 }); }
    drawGoal(x, y) { const p = this.center(x, y), c = this.add.container(p.x, p.y); this.board.add(c); const rings = [.34, .25, .15].map((n, i) => { const r = this.add.circle(0, 0, this.tile * n, 0x39e5ff, i === 2 ? .85 : .08); r.setStrokeStyle(2, 0x44eaff, .7); return r; }); c.add(rings); this.tweens.add({ targets: rings[0], scale: 1.18, alpha: .15, duration: 1000, yoyo: true, repeat: -1 }); }
    drawRobot() { const p = this.center(state.x, state.y); this.robot = this.add.container(p.x, p.y); this.board.add(this.robot); const shadow = this.add.ellipse(0, this.tile * .26, this.tile * .54, this.tile * .18, 0x000000, .4), body = this.add.graphics(); body.fillStyle(0xeafcff).fillRoundedRect(-this.tile * .25, -this.tile * .24, this.tile * .5, this.tile * .46, 14); body.fillStyle(0x42ddef).fillRoundedRect(-this.tile * .2, -this.tile * .16, this.tile * .4, this.tile * .2, 9); body.fillStyle(0x102447).fillCircle(-this.tile * .09, -this.tile * .06, 4).fillCircle(this.tile * .09, -this.tile * .06, 4); body.fillStyle(0x8067ff).fillRoundedRect(-this.tile * .17, this.tile * .07, this.tile * .34, this.tile * .09, 5); const antenna = this.add.graphics(); antenna.lineStyle(4, 0xdffcff).lineBetween(0, -this.tile * .24, 0, -this.tile * .36); antenna.fillStyle(0xffdc5e).fillCircle(0, -this.tile * .39, 6); const arrow = this.add.triangle(0, -this.tile * .56, 0, -14, -9, 5, 9, 5, 0x32e6ff).setAngle(state.dir * 90); this.robot.add([shadow, body, antenna, arrow]); this.tweens.add({ targets: this.robot, scaleY: .97, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.inOut' }); }
    async animate(command, ok) { const next = this.center(state.x, state.y); if (command === 'forward' && ok) {
        this.tweens.add({ targets: this.robot, x: next.x, y: next.y, duration: 360, ease: 'Back.out' });
        this.cameras.main.flash(100, 50, 230, 255, false);
    }
    else if (command !== 'forward') {
        this.tweens.add({ targets: this.robot, angle: state.dir * 90, duration: 260, ease: 'Back.out' });
    }
    else {
        this.cameras.main.shake(180, .008);
        this.cameras.main.flash(120, 255, 60, 110, false);
    } await new Promise(r => setTimeout(r, 430)); this.renderLevel(); }
}
const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'game', backgroundColor: '#0b0926', scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' }, scene: [CircuitScene], render: { antialias: true } });
const scene = () => game.scene.getScene('circuit');
function sync() { const l = state.data; el('level').textContent = `${state.level + 1}/${LEVELS.length}`; el('stars').textContent = String(totalStars); el('mission-title').textContent = l.title; el('mission-text').textContent = l.text; el('count').textContent = `${program.length} / ${MAX_COMMANDS}`; const p = el('program'); p.innerHTML = program.length ? program.map((c, i) => `<button class="step ${c}" data-index="${i}" aria-label="Remove ${c}">${c === 'forward' ? '↑' : c === 'left' ? '↶' : '↷'}</button>`).join('') : '<span class="empty">Drop commands here</span>'; p.querySelectorAll('.step').forEach(n => n.addEventListener('click', () => { if (!running) {
    program.splice(Number(n.dataset.index), 1);
    sync();
} })); }
function add(c) { if (running)
    return; if (program.length >= MAX_COMMANDS)
    return toast('Program memory is full'); program.push(c); sync(); tone(320 + program.length * 25, .06); }
function tone(freq, dur = .12) { if (!soundOn)
    return; const ac = new AudioContext(), o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(.05, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur); }
function toast(msg) { const t = el('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 1800); }
async function run() { if (running || !program.length)
    return toast('Add some commands first'); running = true; (el('run')).disabled = true; state.reset(); scene().renderLevel(); for (let i = 0; i < program.length; i++) {
    document.querySelectorAll('.step').forEach((x, j) => x.classList.toggle('active', i === j));
    const ok = state.step(program[i]);
    tone(ok ? 420 + i * 22 : 120, .14);
    await scene().animate(program[i], ok);
    if (!ok) {
        toast('Bump! Roby hit a blocker.');
        break;
    }
    if (state.won)
        break;
} document.querySelectorAll('.step').forEach(x => x.classList.remove('active')); running = false; (el('run')).disabled = false; if (state.won)
    win();
else
    toast(state.x === state.data.goal.x && state.y === state.data.goal.y ? 'Collect every data spark first!' : 'Not quite—edit your code and retry!'); }
function win() { const earned = program.length <= state.data.par ? 3 : program.length <= state.data.par + 2 ? 2 : 1; totalStars += earned; el('rating').textContent = '★'.repeat(earned) + '☆'.repeat(3 - earned); el('result').textContent = `You solved ${state.data.title} with ${program.length} commands.`; el('modal').classList.remove('hidden'); tone(660, .25); setTimeout(() => tone(880, .3), 180); }
document.querySelectorAll('.command').forEach(b => b.onclick = () => add(b.dataset.command));
el('clear').onclick = () => { if (!running) {
    program = [];
    state.reset();
    scene().renderLevel();
    sync();
} };
el('run').onclick = run;
el('sound').onclick = () => { soundOn = !soundOn; el('sound').textContent = soundOn ? '♪' : '×'; };
el('next').onclick = () => { el('modal').classList.add('hidden'); state.level = (state.level + 1) % LEVELS.length; state.reset(); program = []; scene().renderLevel(); sync(); };
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'w')
    add('forward'); if (e.key.toLowerCase() === 'a')
    add('left'); if (e.key.toLowerCase() === 'd')
    add('right'); if (e.key === 'Enter')
    run(); });
sync();


