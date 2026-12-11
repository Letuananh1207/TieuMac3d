/**
 * Canvas 3D: trang xem thiết kế cảnh (web/design.html, `npm run build:design`). Dựng cảnh bằng đúng code của app
 * từ đặc tả `design/scene/scene.json`, thêm camera bay tự do và lớp phủ (va chạm, vùng, lưới, toạ độ).
 * Không vào app — xem decisions/0002-thiet-ke-3d.md.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import './style.css';
import { Colliders } from './collision/colliders';
import { OrbitCamera } from './input/orbitCamera';
import { overviewView } from './baoQuat';
import { CayAn } from './scene/cayAn';
import { NgoiMat, type SitPlace } from './ngoiMat';
import { addCushion, SEAT_TOP } from './scene/daiDa';
import { createPlayerCharacter } from './player/playerCharacter';
import { genderFromUrl } from './zones/gioiTinh';
import { createDiscipleCharacter } from './player/discipleCharacter';
import { placeNpcs, type MovingNpc } from './player/npc';
import { apCuChiDi } from './player/npcDi';
import { buoiGiangPreview } from './buoiGiangPreview';
import type { CharacterState } from './player/character';
import { RUN_SPEED, WALK_SPEED } from './player/controller';
import { HOME_SCENE, loadScene } from './scene/loadSpec';
import { createMapScroll } from './scene/banDo';
import { JOURNEY_MAP, placeStates } from './zones/journeyMap';
import { TU_VUNG } from './zones/tuVung/tu';
import { viewDistance } from './scene/farMountains';
import { mergeStatic } from './scene/merge';
import { portalRect } from './scene/portals';
import { createStage } from './scene/renderer';
import { isColorManaged, isSoft, withLawnParam, withLookParam } from './scene/look';
import { addVignette } from './ui/vignette';
import { signText } from './scene/signAtlas';
import { TREE_KINDS } from './scene/spec';
import { buildWorld } from './scene/world';
import { houseLines, withHouseParam } from './nhaPreview';
import { withTreeParam } from './scene/hoaDaoCanh';
import { hourSlider, NgayDem } from './ngayDem';
import { addTownPreview } from './townPreview';
import { addTieuNhiPreview } from './tieuNhiPreview';
import { DanTranh } from './danTranh';
import { playerModelUrl } from './player/playerCharacter';
import { addGardenPreview } from './vuonPreview';
import { addChoCaPreview } from './choCaPreview';
import { addDecorPreview } from './decorPreview';
import { addTrucLamPreview } from './trucLamPreview';
import { addTrucLamHudPreview } from './trucLamHudPreview';
import { LopHoc } from './lopHoc';
import { VongHoc } from './vongHoc';
import { freshKhoa } from './zones/lopHoc';
import { addDongTacPreview } from './dongTacPreview';
import { inRect } from './scene/rooms';
import { el } from './ui/dom';
import { chiSoCanhGio, giayTrongNgayVN, gioKhacNhatQuy } from './zones/gioVN';
import { emotePreview } from './bieuCamPreview';
import { addCranePreview } from './hacPreview';
import { addMatPreview } from './matPreview';
import { addTrangPhucPreview } from './trangPhucPreview';
import { preloadHoanhPhi } from './scene/kien_truc/hoanh_phi';

// biến thể bố cục chỉ cho Canvas 3D (glob: chưa có file thì rỗng)
const VARIANTS: Record<string, unknown> = import.meta.glob('../../design/scene/bien_the/*.json', { eager: true, import: 'default' });

const fmt = (v: number): string => v.toFixed(1).replace('.', ',').replace('-', '−');

function li(text: string, cls?: string): HTMLLIElement {
  const e = document.createElement('li');
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

async function boot(): Promise<void> {
  // ?vung=rung-truc → xem cảnh vùng; không có → tông môn
  const query = new URLSearchParams(location.search);
  // ?bocuc=mo → biến thể bố cục design/scene/bien_the/mo.json ghép lên tông môn (bản thử để so — V-42); app không đọc
  const bocuc = query.get('bocuc');
  const patch = bocuc ? VARIANTS[`../../design/scene/bien_the/${bocuc}.json`] : undefined;
  const SCENE = loadScene(query.get('vung'), bocuc && patch !== undefined ? { name: bocuc, patch } : undefined);
  if (bocuc && patch === undefined) SCENE.problems.push(`?bocuc=${bocuc}: không có design/scene/bien_the/${bocuc}.json — đang xem bản chính`);
  const SCENE_FILE = SCENE.file;
  // ?look=cu — xem kiểu nhìn cũ để so (kế hoạch 2026-11-14-canh-dep)
  // &mau-nha=khoi-gop|<mã> · &khoi — nhà kín bằng model / bản khối (nhaPreview.ts, V-88)
  // &cay=hoa-dao&cay-so=2 — thử kiểu cây mới trên cây lẻ (V-187, hoaDaoCanh.ts)
  // &co=a|b|c — mẫu so mặt cỏ (V-348: A sắc độ · B vẽ tay · C điểm xuyết), `thamCo.ts`
  const spec = withLawnParam(withTreeParam(withHouseParam(withLookParam(SCENE.spec, query.get('look')), query), query, TREE_KINDS), query.get('co'));
  await Promise.allSettled([
    document.fonts.load('700 72px Lora', `Aa${signText(spec)}`),
    preloadHoanhPhi(),
    document.fonts.load('700 13px "Be Vietnam Pro"'),
    document.fonts.load('700 52px "Han Serif"', `${TU_VUNG.map((t) => t.han).join('')}${signText(spec)}` || '字'),
  ]);
  const canvas = el<HTMLCanvasElement>('stage');
  // nhìn từ trên: đủ cao để thấy cả sân / cả vùng địa hình
  const topHeight = Math.max(spec.walls.half * 3, spec.ground.size * 0.9, spec.terrain.enabled ? spec.terrain.size * 0.9 : 0);
  const { renderer, scene, camera } = createStage(canvas, spec.camera.fov, Math.max(viewDistance(spec), topHeight + 60), {
    colorManaged: isColorManaged(spec.look),
  });
  const colliders = new Colliders();
  const world = buildWorld(scene, colliders, spec);
  const houseInfo = await houseLines(world.ready, query); // model nhà nạp xong trước khung đầu (đo draw call có model)
  const vignette = isSoft(spec.look) ? addVignette(canvas, spec.look.vignette, spec.look.vignetteColor) : null; // như app (main.ts)
  // ngày đêm như app: ?gio=21 ép giờ, ?gio=17&toc=60 tua nhanh; thanh trượt giờ ở bảng (R-NGAY-1)
  const ngayDem = new NgayDem(world.dayNight, spec, query, vignette);
  // `?debug`: công cụ đo / gỡ lỗi đọc cảnh (như main.ts)
  if (query.has('debug')) Object.assign(window, { __hocXa: { scene, camera } });
  hourSlider(ngayDem, el<HTMLInputElement>('gio'), el('gioNhan'), query);
  for (const room of world.rooms) {
    if (!room.teacher) continue;
    const t = createDiscipleCharacter({ robe: '#3f5fa0', trim: '#2b5446' });
    t.root.position.set(room.teacher.x, room.teacher.y, room.teacher.z);
    t.facing.rotation.y = room.teacher.rotY;
    scene.add(t.root);
    mergeStatic(t.root, new Set()); // như main.ts: thầy đứng yên, gộp khối theo màu
  }
  // vòng trận: ?nap=0..1 — xem hiệu ứng nạp (vòng sáng, cột sáng) để chụp (R-HANH-2)
  const nap = Number(new URLSearchParams(location.search).get('nap') ?? 0);
  world.teleport?.setCharge(Number.isFinite(nap) ? nap : 0);
  world.teleport?.update(0.6);
  // ?bando — mở sẵn cuộn bản đồ truyền tống để chụp (không khoá vùng: vùng có cảnh đi được, còn lại sắp mở — R-HANH-1/2)
  if (new URLSearchParams(location.search).has('bando')) {
    const scroll = createMapScroll(scene, camera, JOURNEY_MAP);
    const states = placeStates(JOURNEY_MAP.places, SCENE.id, HOME_SCENE, new Set(['rung-truc']));
    camera.updateMatrixWorld();
    scroll.open(world.teleport?.center ?? new THREE.Vector3(), states);
    const cham = new URLSearchParams(location.search).get('cham');
    for (let i = 0; i < 30; i++) scroll.update(0.05);
    if (cham) scroll.flash(cham);
    requestAnimationFrame(function keep() {
      scroll.update(0); // giữ cuộn trước camera khi camera bay
      requestAnimationFrame(keep);
    });
  }

  // ?nhan-vat= như app: mặc định model AI .glb; =chibi, =tieu-mac, =khoi (đệ tử khối), =gau; nút ở bảng đổi
  // `&gioi=nu` — nhân vật chính nữ (R-NV-4; chưa có model nữ → model nam)
  const character = await createPlayerCharacter(new URLSearchParams(location.search).get('nhan-vat'), genderFromUrl(location.search) ?? 'nam');
  // ?nv=x,z[,y] — đặt nhân vật chỗ khác (vd. trong giảng đường để xem nội thất, mái mờ); y = chân ở độ cao nào (tầng 2)
  const nv = (new URLSearchParams(location.search).get('nv') ?? '').split(',').map(Number);
  const nvOk = (nv.length === 2 || nv.length === 3) && nv.every(Number.isFinite);
  const [sx, sz] = nvOk ? nv : spec.player.start;
  const startY = world.surface.heightAt(sx, sz, nvOk ? nv[2] : undefined);
  character.root.position.set(sx, Number.isFinite(startY) ? startY : 0, sz);
  scene.add(character.root);
  // NPC như app (R-NPC-1); lỗi nạp hiện cùng lỗi đặc tả ở bảng
  const npcSet = await placeNpcs(scene, colliders, spec.npcs, (x, z) => world.surface.heightAt(x, z));
  for (const npc of npcSet.npcs) apCuChiDi(npc); // NPC đi / phục vụ theo chuẩn cử chỉ như app (R-NPC-15)
  for (const npc of npcSet.npcs) npc.update(0);
  // ?mat=giua|trai|phai|len|xuong|to|chop|lim — ghim mắt chủ trò Long Cung để chụp soát (V-272): hướng, khép mí trên, mở to
  const epMat = ({ giua: [0, 0, 0, 0], trai: [-1, 0, 0, 0], phai: [1, 0, 0, 0], len: [0, -1, 0, 0], xuong: [0, 1, 0, 0], to: [0, 0, 0, 1], chop: [0, 0, 0.5, 0], lim: [0, 0, 0.3, 0] } as Record<string, number[]>)[query.get('mat') ?? ''];
  if (epMat) for (const npc of npcSet.npcs) npc.epMat?.({ gx: epMat[0], gy: epMat[1], tren: epMat[2], to: epMat[3] });
  // ?ranh=<kiểu> — chủ trò Long Cung chạy mãi một động tác rảnh (chụp dãy khung — V-274): quay | nghieng | vuot | chao | dem | nhun | ngo | vay | duoi | moi | xoay
  const epRanh = query.get('ranh');
  if (epRanh) for (const npc of npcSet.npcs) npc.epRanh?.(epRanh);
  // ?dang=buoi-giang&buoc=giang|tam-dung|hoi|sai|het|thi — buổi giảng ngồi án như app (buoiGiangPreview.ts, V-243)
  const giang = buoiGiangPreview(new URLSearchParams(location.search), scene, spec, world, colliders, npcSet.npcs, camera);
  world.update(1, character.root.position); // mờ mái ngay nếu đặt trong nhà (ảnh chụp không đợi 0,3 s)

  /* ---------- bảng: nguồn + lỗi đặc tả ---------- */
  el('source').textContent = SCENE.fromFile
    ? `Đọc từ ${SCENE_FILE}`
    : `Chưa có ${SCENE_FILE} — đang xem cảnh mặc định trong code (web/src/scene/spec.ts)`;
  const problems = [...SCENE.problems, ...npcSet.problems];
  const box = el('problems');
  if (problems.length === 0) {
    const ok = document.createElement('div');
    ok.className = 'ok';
    ok.textContent = 'Không có lỗi.';
    box.replaceChildren(ok);
  } else {
    const ul = document.createElement('ul');
    ul.append(...problems.map((p) => li(p, 'bad')));
    box.replaceChildren(ul);
  }
  el('zones').replaceChildren(
    ...world.zoneAnchors.map((z) => li(`${z.id}: tâm (${fmt(z.x)}; ${fmt(z.z)}), bán kính ${fmt(z.r)}`)),
  );
  const panel = el('panel');
  el('collapse').addEventListener('click', (e) => {
    const collapsed = panel.toggleAttribute('data-collapsed');
    (e.currentTarget as HTMLButtonElement).textContent = collapsed ? 'Mở' : 'Thu gọn';
  });

  /* ---------- lớp phủ ---------- */
  const colliderLayer = new THREE.Group();
  const lineMat = new THREE.LineBasicMaterial({ color: 0xff4d3d });
  for (const b of colliders.boxes) {
    const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(b.maxX - b.minX, 1.2, b.maxZ - b.minZ));
    const m = new THREE.LineSegments(geo, lineMat);
    m.position.set((b.minX + b.maxX) / 2, 0.6, (b.minZ + b.maxZ) / 2);
    colliderLayer.add(m);
  }
  for (const c of colliders.circles) {
    const geo = new THREE.EdgesGeometry(new THREE.CylinderGeometry(c.r, c.r, 1.2, 32));
    const m = new THREE.LineSegments(geo, lineMat);
    m.position.set(c.x, 0.6, c.z);
    colliderLayer.add(m);
  }
  const zoneLayer = new THREE.Group();
  const zoneMat = new THREE.MeshBasicMaterial({ color: 0xe0ae4c, side: THREE.DoubleSide });
  for (const z of world.zoneAnchors) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(z.r - 0.1, z.r, 48), zoneMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(z.x, 0.04, z.z);
    zoneLayer.add(ring);
  }
  // cổng đi bộ (R-HANH-4): khung vùng chạm (xanh) + mũi tên chỗ đứng khi tới từ cảnh đích
  const portalMat = new THREE.LineBasicMaterial({ color: 0x4fd1a5 });
  for (const p of spec.portals) {
    const r = portalRect(p);
    const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(r.maxX - r.minX, 2.2, r.maxZ - r.minZ)), portalMat);
    box.position.set((r.minX + r.maxX) / 2, 1.1, (r.minZ + r.maxZ) / 2);
    const a = (p.arrive.rotY * Math.PI) / 180;
    const at = new THREE.Vector3(p.arrive.at[0], 0.3, p.arrive.at[1]);
    zoneLayer.add(box, new THREE.ArrowHelper(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), at, 1.6, 0x4fd1a5, 0.5, 0.35));
  }
  const gridLayer = new THREE.Group();
  const grid = new THREE.GridHelper(spec.ground.size, spec.ground.size, 0xe0ae4c, 0x5a4a3a);
  grid.position.y = 0.02;
  gridLayer.add(grid, new THREE.AxesHelper(6));
  gridLayer.visible = false;
  scene.add(colliderLayer, zoneLayer, gridLayer);
  const bindToggle = (id: string, layer: THREE.Object3D): void => {
    const input = el<HTMLInputElement>(id);
    layer.visible = input.checked;
    input.addEventListener('change', () => (layer.visible = input.checked));
  };
  bindToggle('showColliders', colliderLayer);
  bindToggle('showZones', zoneLayer);
  bindToggle('showGrid', gridLayer);

  /* ---------- camera bay tự do + góc nhìn có sẵn ---------- */
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.02; // không chui xuống dưới mặt sân
  const params0 = new URLSearchParams(location.search);
  const cayAn = new CayAn(scene);
  requestAnimationFrame(function keepHidden() {
    cayAn.keep(); // cánh hoa đào tự bật theo giờ — giữ ẩn
    requestAnimationFrame(keepHidden);
  });
  const coverStrips = (top: number, bottom: number): void => {
    for (const [h, edge] of [[top, 'top'], [bottom, 'bottom']] as const) {
      if (!(h > 0)) continue;
      const d = document.createElement('div');
      d.style.cssText = `position:fixed;left:0;right:0;${edge}:0;height:${h * 100}%;z-index:5;pointer-events:none;background:rgba(120,80,50,.72)`;
      document.body.append(d);
    }
  };
  const playerView = (far: boolean): void => {
    scene.fog = fog;
    const orbit = new OrbitCamera(spec.camera);
    orbit.viewAspect = camera.aspect; // khung phòng (gian trong — V-71) tính theo khung hình thật
    if (far) orbit.toggleView();
    const focus = character.root.position;
    character.facing.rotation.y = orbit.yaw + Math.PI; // như app: quay lưng về camera
    // ?dang=ngoi: camera Tĩnh toạ như app (R-DIEU-7)
    if (!far && new URLSearchParams(location.search).get('dang') === 'ngoi') orbit.sit(true, character.facing.rotation.y);
    // ?bq=trang-tri | kho-nong: camera bao quát cố định theo khu như app (V-182 — R-NHA-6, R-NONG-12), ẩn nhân vật
    const bq = new URLSearchParams(location.search).get('bq');
    if (!far && (bq === 'trang-tri' || bq === 'kho-nong')) {
      const v = overviewView(spec, bq);
      orbit.decorView(true, v);
      character.root.visible = !orbit.overview;
      // &che=trên,dưới (0–1): phần màn dải kho / gợi ý che như app (V-191) — vẽ dải giả lập để chụp
      const [top, bottom] = (params0.get('che') ?? '').split(',').map(Number);
      if (Number.isFinite(top) && Number.isFinite(bottom)) {
        orbit.overviewCover = { top, bottom };
        coverStrips(top, bottom);
      }
      const ov = spec.camera.overview;
      if (v && ov.hideTrees && !params0.has('giu-cay')) cayAn.set(v, ov.hideMargin); // ẩn cây che như app (&giu-cay = giữ)
    }
    orbit.update(camera, focus, 0, true, (x, z) => world.surface.heightAt(x, z));
    controls.target.copy(orbit.lookTarget); // đúng điểm ngắm của app (nhân vật ở 1/3 dưới màn)
  };
  el('viewPlayer').addEventListener('click', () => playerView(false));
  el('viewYard').addEventListener('click', () => playerView(true));
  const fog = scene.fog;
  const topView = (): void => {
    scene.fog = null; // nhìn từ trên cao: sương che hết cảnh
    camera.position.set(0, topHeight, 0.01);
    controls.target.set(0, 0, 0);
  };
  el('viewTop').addEventListener('click', topView);
  // ?view=tren | ca-san (mặc định góc chơi) — để chụp ảnh cảnh tự động
  const params = new URLSearchParams(location.search);
  const view = params.get('view');
  if (view === 'tren') topView();
  else playerView(view === 'ca-san');
  // ?chup — ảnh sạch: ẩn bảng + lớp phủ (ảnh cảnh, ảnh đầu vào cho Hunyuan — skill /tai-nguyen)
  if (params.has('chup')) {
    panel.hidden = true;
    for (const id of ['showColliders', 'showZones', 'showGrid']) {
      const box = el<HTMLInputElement>(id);
      if (box.checked) box.click();
    }
  }
  // ?cam=x,y,z&tam=x,z[,y] — đặt camera nhìn vào một điểm (chụp chi tiết một nhà / vật; y thiếu = 1,5 — cận NPC ngồi: y thấp)
  const nums = (key: string): number[] => (params.get(key) ?? '').split(',').map(Number);
  const [cx, cy, cz] = nums('cam');
  const [tx, tz, ty] = nums('tam');
  if ([cx, cy, cz, tx, tz].every(Number.isFinite)) {
    camera.position.set(cx, cy, cz);
    controls.target.set(tx, Number.isFinite(ty) ? ty : 1.5, tz);
  }
  // ?nhin-npc=<mã>[&lech=<m>] — camera trước mặt NPC theo hướng đặc tả, đúng độ cao nền (chụp dãy khung cử chỉ — V-276)
  const npcNhin = npcSet.npcs.find((n) => n.id === params.get('nhin-npc'));
  // NPC đi (Lão Canh): camera bám theo chỗ + hướng hiện tại mỗi khung (`nhinNpc` trong vòng vẽ)
  const nhinNpc = (): void => {
    if (!npcNhin) return;
    const di = 'character' in npcNhin ? (npcNhin as MovingNpc).character.facing.rotation.y : null;
    // &goc=<độ> xoay chỗ đứng camera quanh NPC (90 = nhìn nghiêng từ bên trái NPC), &xa=<m> khoảng cách (cận cảnh tay — V-302)
    const a = (di ?? THREE.MathUtils.degToRad(spec.npcs.find((n) => n.id === npcNhin.id)?.rotY ?? 0)) + THREE.MathUtils.degToRad(Number(params.get('goc')) || 0);
    const lech = Number(params.get('lech')) || 0;
    const xa = Number(params.get('xa')) || 3.4;
    const p = npcNhin.root.position;
    const cao = Number(params.get('cao')) || 1.1; // &cao=<m> tâm nhìn trên nền (cận cảnh tay ≈ 0,7)
    controls.target.set(p.x, p.y + cao, p.z);
    camera.position.set(p.x + Math.sin(a) * xa + Math.cos(a) * lech, p.y + cao + (0.65 * xa) / 3.4, p.z + Math.cos(a) * xa - Math.sin(a) * lech);
  };
  nhinNpc();
  const bamNpc = !!npcNhin && 'character' in npcNhin;

  // ?dang=go-mo — bản thử Tiểu Líu Lo + Lão Canh (model thế nhan-vat.glb hoặc `&nhan-vat=<mã>` — playerModelUrl), đường vòng B, &gio=08:59:50, &theo (townPreview.ts)
  // Lão Canh đã có trong đặc tả → đi theo đồng hồ như app ở mọi trang (`&gio`, `&theo` dùng được không cần ?dang=go-mo)
  const town = await addTownPreview(scene, colliders, spec, (x, z) => world.surface.heightAt(x, z), params, npcSet.npcs);
  if (town?.lines.length) el('problems').append(...town.lines.map((t) => li(t)));
  // ?dang=vuon-rau — vườn rau điền sẵn + bảng mẫu 8 cây × 4 dáng (vuonPreview.ts, R-VUON-4)
  // ?dang=dan-tranh — nhạc công thế (nhan-vat.glb hoặc `&nhan-vat=<mã>`; artifact không có .glb → đệ tử khối đứng) ngồi gảy trên bục đàn + tiếng đàn, để duyệt chỗ (R-NPC-9, R-AM-2)
  const dan = params.get('dang') === 'dan-tranh' ? await DanTranh.create(scene, spec, (x, z) => world.surface.heightAt(x, z), { url: playerModelUrl(params.get('nhan-vat')), block: () => createDiscipleCharacter() }) : null;
  dan?.epRanh(epRanh); // ?ranh=ngang@k — ghim nhạc công ngước nhìn (1) / nhìn dây (0) (chụp dãy khung V-289)
  // ?dang=lam-vuon[&viec=…][&t=…] — nhân vật diễn 6 việc làm vườn + hạt / nước / sâu / cỏ / quả bay (vuonPreview.ts, R-VUON-13)
  const vuon = addGardenPreview(scene, spec, world.garden, params, (x, z) => world.surface.heightAt(x, z), character);
  let fishSit = false; // &nong-ngoi: ngồi xếp bằng câu ở đệm (dáng Ngồi nghỉ)
  // ?nong=day — nông trại có đủ sản phẩm (thóc, trứng, cỏ, sữa, phao chìm) để chụp so concept (V-114); ?nong=float phao nổi
  if (world.farm && params.has('nong')) {
    const full = params.get('nong') === 'day';
    world.farm.setCoop(full, full);
    world.farm.setPen(full, full);
    if (params.has('nong-khoa')) world.farm.setPondLock(true); // &nong-khoa — ao cấm câu: dấu khoá trên đệm + thẻ biển (R-NONG-16)
    // &nong-ngoi=<i> — nhân vật ngồi câu ở chỗ câu i (đệm ngồi câu V-123 / đầu bến), quay mặt ra phao đang thả
    const ngoi = Number(params.get('nong-ngoi'));
    const spot = params.has('nong-ngoi') && Number.isInteger(ngoi) ? world.farm.fishing[ngoi] : undefined;
    world.farm.bobber.set(full ? 'bite' : params.has('nong-khoa') ? 'off' : 'float', spot ? ngoi : 0);
    if (spot) {
      character.root.position.copy(spot.stand);
      character.facing.rotation.y = Math.atan2(spot.float.x - spot.stand.x, spot.float.z - spot.stand.z);
      fishSit = spot.sit;
    }
    // &nong-t=<giây> — chạy trước cá bơi / phao (chụp headless ít khung): cá đã tụ về phao (V-117)
    for (let i = 0; i < Math.min(600, Number(params.get('nong-t')) * 30 || 0); i++) world.farm.update(1 / 30);
  }
  if (vuon) el('problems').append(...vuon.lines.map((t) => li(t)));
  // trò nhỏ Trúc Lâm (V-66 B4): đệm đàn, măng hôm nay, mưa — `?dang=hai-mang[&mua]` (trucLamPreview.ts)
  const truc = addTrucLamPreview(scene, colliders, spec, world, params);
  if (truc?.lines.length) el('problems').append(...truc.lines.map((t) => li(t)));
  // &hud=… — HUD 3 trò Trúc Lâm dựng bằng lớp HUD của app với dữ liệu mẫu (trucLamHudPreview.ts, thiết kế 2026-11-16.13)
  const trucHud = addTrucLamHudPreview(params, camera, (x, z) => world.surface.heightAt(x, z));
  // &lop-vung=khoa|moi|dat|chua-dat|chung-chi|nhap-mon — màn lớp thầy vùng / cột tab Mặc Ông (thiết kế 2026-12-06.4, vongHoc.ts)
  if (params.has('lop-vung')) new VongHoc({ khoa: freshKhoa, daGap: () => new Set() }).preview(params, new LopHoc(null));
  if (trucHud) el('problems').append(li(trucHud));
  // ?dang=dong-tac&nv=thu-thu[&tinh=…] — phòng thử động tác xương chuẩn + thanh trượt (dongTacPreview.ts, R-NPC-10)
  const dong = await addDongTacPreview(scene, colliders, spec, (x, z) => world.surface.heightAt(x, z), params, (x, z) => {
    if (params.has('cam')) return; // ?cam=…&tam=… đã đặt góc nhìn
    controls.target.set(x, 1.2, z);
    camera.position.set(x + 2, 3.2, z + 9);
  });
  if (dong) el('problems').append(...dong.lines.map((t) => li(t)));
  // ?dang=hac[&mau=khoi-gop|hac|<mã>][&khoi][&gap=1][&vo=len|xuong][&goc=truoc|sau-tren|ben] — hạc truyền tống lượn tại chỗ, nhân vật ngồi lưng (hacPreview.ts)
  const hac = await addCranePreview(scene, spec, params, (x, z) => world.surface.heightAt(x, z), character, (pos, tam) => {
    camera.position.set(...pos);
    controls.target.set(...tam);
  });
  if (hac) el('problems').append(...hac.lines.map((t) => li(t)));
  // ?dang=mat[&nv=…][&mi=…][&bc=…&t=…][&goc=…][&xa] — duyệt mí mắt: chớp, biểu cảm, ngủ gật (matPreview.ts, R-MAT-1/2)
  (await addMatPreview(scene, spec, params, (x, z) => world.surface.heightAt(x, z), (pos, tam) => (camera.position.set(...pos), controls.target.set(...tam))))?.lines.forEach((t) => el('problems').append(li(t)));
  // ?dang=trang-phuc[&mac=…][&goc=…][&dong=…][&bc=…][&viec=…][&t=…] — PoC mặc đồ: nhân vật gốc cạnh bản mặc món (trangPhucPreview.ts, quyết định 0007)
  (await addTrangPhucPreview(scene, spec, params, (x, z) => world.surface.heightAt(x, z), (pos, tam) => (camera.position.set(...pos), controls.target.set(...tam))))?.lines.forEach((t) => el('problems').append(li(t)));
  el('problems').append(...houseInfo.map((t) => li(t)));
  const follow = params.has('theo') && town?.walker ? town.walker.root.position.clone() : null;
  // ?dang=trang-tri&so=20&ma=ban-tra:0:0:45&vungcam — đồ trang trí tự do rải sẵn + bóng ma + vùng cấm (decorPreview.ts, R-NHA-7)
  const decorPv = addDecorPreview(scene, colliders, spec, SCENE.id, (x, z) => world.surface.heightAt(x, z), params);
  if (decorPv) el('problems').append(...decorPv.lines.map((t) => li(t)));

  /* ---------- chạm mặt sân → toạ độ ---------- */
  const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2, 8), new THREE.MeshBasicMaterial({ color: 0x7bc86c }));
  marker.visible = false;
  scene.add(marker);
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let down: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }));
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(world.ground)[0];
    if (!hit) return;
    marker.position.set(hit.point.x, 1, hit.point.z);
    marker.visible = true;
    el('pick').textContent = `x ${fmt(hit.point.x)} · z ${fmt(hit.point.z)}`;
  });

  /* ---------- vòng lặp ---------- */
  const stats = el('stats');
  const layers = [colliderLayer, zoneLayer, gridLayer, marker];
  /** Đo đúng số app sẽ vẽ: vẽ thử một lần với lớp phủ tắt, đọc số, rồi bật lại. */
  function measure(fps: string): void {
    const shown = layers.map((l) => l.visible);
    for (const l of layers) l.visible = false;
    renderer.render(scene, camera);
    const { calls, triangles } = renderer.info.render;
    layers.forEach((l, i) => (l.visible = shown[i]));
    renderer.render(scene, camera);
    stats.textContent =
      `${calls} draw call · ${triangles.toLocaleString('vi-VN')} tam giác (không tính lớp phủ) · ` +
      `${colliders.boxes.length + colliders.circles.length} vật cản · ${fps} fps`;
  }
  let acc = 0;
  let frames = 0;
  let first = true;
  const clock = new THREE.Clock();
  // ?di=0..1 — nhân vật đi tại chỗ với tốc độ đó (xem dáng đi / động tác); không có = đứng yên
  let walkSpeed = Math.min(1, Math.max(0, Number(params.get('di') ?? 0) || 0));
  // ?pha=<radian> — đặt sẵn pha bước (1,57 = bước dài nhất) để chụp đúng một tư thế; dùng cùng ?di=1
  // ?bieu-cam=binh|chao|doc|nghi|vui|dinh-muc|ngu — nhân vật chibi đổi biểu cảm
  const setFace = (e: string): void => {
    if ('setExpression' in character) (character as { setExpression(e: string): void }).setExpression(e);
  };
  const expr = params.get('bieu-cam');
  if (expr) setFace(expr);
  // nút ở bảng: đổi nhân vật (nạp lại trang với ?nhan-vat=), biểu cảm (tức thì), đi tại chỗ
  for (const b of el('pickChar').querySelectorAll<HTMLButtonElement>('button')) {
    b.addEventListener('click', () => {
      const p = new URLSearchParams(location.search);
      p.set('nhan-vat', b.dataset.nv ?? 'chibi');
      location.search = p.toString();
    });
  }
  for (const b of el('pickFace').querySelectorAll<HTMLButtonElement>('button')) {
    b.addEventListener('click', () => setFace(b.dataset.bc ?? 'binh'));
  }
  const walkBox = el<HTMLInputElement>('walkToggle');
  walkBox.checked = walkSpeed > 0;
  walkBox.addEventListener('change', () => (walkSpeed = walkBox.checked ? 1 : 0));
  const phase = Number(params.get('pha'));
  // ?dang=chay|nhay|ngoi|chao|vuon|nhin — dựng sẵn một dáng để chụp (R-DIEU-5…8)
  const pose = params.get('dang');
  const poseState: CharacterState = { mps: 0, air: false, vy: 0, sit: 0, bow: 0, idle: 0 };
  if (fishSit) poseState.sit = 1;
  if (pose === 'chay') poseState.mps = RUN_SPEED;
  else if (pose === 'nhay') poseState.air = true;
  else if (pose === 'ngoi' || pose === 'ngoi-mat' || pose === 'tieu-nhi' || pose === 'hac') poseState.sit = 1;
  // &bo-doan — Tĩnh toạ (`ngoi` / `ngoi-mat` chỗ `on`) trên bồ đoàn rơm đặt tại chỗ (xem dáng xếp bằng V-357)
  if ((pose === 'ngoi' || (pose === 'ngoi-mat' && (params.get('cho') ?? 'on') === 'on')) && params.has('bo-doan')) {
    const p = character.root.position;
    addCushion(scene, p.x, p.y, p.z);
    p.y += SEAT_TOP.dem;
  }
  if (hac) poseState.ride = hac.ride; // ngồi cưỡi hạc (R-HANH-5)
  else if (pose === 'chao') poseState.bow = 1;
  else if (pose === 'vuon') poseState.idle = 7.25;
  else if (pose === 'nhin') poseState.idle = 14.6;
  // đàn cá chép ao Mặc Trì; ?dang=cho-ca[&t=…] — đứng bậc khe rắc mồi, cá xoáy quanh mồi (choCaPreview.ts, R-AO-1)
  const choCa = addChoCaPreview(scene, world.feeds, spec.water, (x, z) => world.surface.heightAt(x, z), params, character.root, character.facing, poseState);
  /** trạng thái mỗi khung: dáng chọn sẵn, hoặc đi bộ tại chỗ (?di / ô Đi tại chỗ — tốc độ 1 = đi bộ hết tốc) */
  const stateNow = (): CharacterState => (pose || fishSit ? poseState : { ...poseState, mps: walkSpeed * WALK_SPEED });
  // ?dang=ngoi-mat[&cho=on|tu-hoc|tra|lan-can|co][&so=<n>] — góc toàn cảnh khi ngồi như app (R-DIEU-7, ngoiMat.ts — V-181): Tĩnh toạ tại chỗ,
  // bồ đoàn tầng 2 Tàng Thư Các, đôn bàn trà trà lâu, ghế lan can tầng 2 trà lâu, bàn cờ.
  // ?dang=tieu-nhi&cho=<0…29>[&t=…][&ngoai] — ngồi chỗ trà lâu, tiểu nhị mang trà như app (tieuNhiPreview.ts, R-TRA-1)
  const tn = addTieuNhiPreview(params, world, npcSet.npcs, colliders);
  if (tn) {
    el('problems').append(...tn.lines.map((t) => li(t)));
    character.root.position.set(tn.seat.x, tn.seat.y, tn.seat.z);
    character.facing.rotation.y = tn.seat.rotY;
  }
  const mat = pose === 'ngoi-mat' || (tn && !params.has('ngoai')) ? ngoiMatPreview(params.get('cho') ?? 'on') : null;
  // ?dang=bieu-cam[&bc=<mã>][&t=<giây>] — dáng 8 biểu cảm (R-BIEU-2, bieuCamPreview.ts); tên biểu cảm hiện ở ô toạ độ
  const bieuCam = emotePreview(params);
  if (pose || fishSit) character.animate(1, poseState.mps / RUN_SPEED, poseState);
  // ?pha=<n> — dựng sẵn một khung đi bộ (một bước dt = n/10 s; &dang=chay → chạy); &dung — giữ nguyên khung đó (chụp so dáng đi, L-18)
  const walkMps = poseState.mps || WALK_SPEED;
  if (Number.isFinite(phase) && phase > 0) character.animate(phase / 10, walkMps / RUN_SPEED, { ...poseState, mps: walkMps });
  const freeze = params.has('dung') && Number.isFinite(phase) && phase > 0;
  interface MatPreview {
    ngoi: NgoiMat;
    third: THREE.PerspectiveCamera;
  }
  function ngoiMatPreview(cho: string): MatPreview {
    const ngoi = new NgoiMat(character, spec.camera);
    ngoi.sight = colliders.sightBlock.bind(colliders); // tránh tường sau lưng như app (V-192)
    let place: SitPlace = { kind: 'on' };
    const seatAt = (x: number, y: number, z: number, rotY: number): void => {
      character.root.position.set(x, y, z);
      character.facing.rotation.y = rotY;
    };
    if (tn) place = { kind: 'ngoi', hold: tn.seat.hold, rail: tn.seat.rail };
    else if (cho === 'tu-hoc' || cho === 'tra' || cho === 'lan-can') {
      const s = world.seats.filter((q) => (cho === 'tu-hoc' ? q.study : q.hold === cho))[Number(params.get('so')) || 0]; // &so=<n> — chỗ thứ n (V-192)
      if (s) seatAt(s.x, s.y, s.z, s.rotY);
      place = cho === 'tu-hoc' ? { kind: 'on' } : { kind: 'ngoi', hold: s?.hold, rail: s?.rail };
    } else if (cho === 'co') {
      const t = world.gameTables.find((q) => q.spec.kind === 'co');
      if (t) {
        const s = t.seats[0];
        seatAt(s.x, s.y, s.z, s.rotY);
        place = { kind: 'ban-choi', game: 'co', center: t.center, rotY: s.rotY };
        t.setStones(Array.from({ length: 169 }, (_, i) => ([84, 85, 71, 98].includes(i) ? 1 : [70, 72, 86].includes(i) ? 2 : 0)));
      }
    } else character.facing.rotation.y = 0;
    world.update(1, character.root.position); // trong nhà: mái mờ sẵn
    // camera ngôi 3 lúc trước khi ngồi: sau lưng như app
    const orbit = new OrbitCamera(spec.camera);
    orbit.yaw = character.facing.rotation.y + Math.PI;
    const third = new THREE.PerspectiveCamera(spec.camera.fov, 1, 0.1, 10);
    orbit.update(third, character.root.position, 0, true, (x, z) => world.surface.heightAt(x, z));
    controls.enabled = false;
    // &ngoai — cùng chỗ, cùng dáng ngồi nhưng nhìn từ ngoài (như người khác thấy / trước khi ngồi): so ảnh + draw call
    if (!params.has('ngoai')) ngoi.sit(place);
    // ảnh chụp: vào hẳn mắt ngay (không đợi trượt 0,4 s — thời gian ảo của Chrome headless trôi không đều)
    for (let i = 0; i < 4; i++) ngoi.update(0.2, camera, third);
    return { ngoi, third };
  }
  // ?tua=<giây> — chạy trước cảnh động (vật bơi / bay, đàn cá) rồi mới chụp: chụp headless thời gian ảo gần như không trôi (V-326)
  for (let i = 0; i < Math.min(3600, (Number(params.get('tua')) || 0) * 30); i++) {
    world.update(1 / 30, character.root.position, camera.position);
    choCa?.(1 / 30);
  }
  // &soi=<góc °>,<xa m>,<cao m> — cận nhân vật: camera quanh nhân vật theo hướng mặt (0 = trước mặt, 90 = bên trái nhân vật),
  // nhìn vào hông + 0,4 m — soát dáng ngồi trên ghế / đôn / đất (V-357); đè góc toàn cảnh của `ngoi-mat`
  const [soiGoc, soiXa, soiCao] = nums('soi');
  const soi = [soiGoc, soiXa, soiCao].every(Number.isFinite);
  const datSoi = (): void => {
    const p = character.root.position;
    const a = character.facing.rotation.y + THREE.MathUtils.degToRad(soiGoc);
    camera.position.set(p.x + Math.sin(a) * soiXa, p.y + soiCao, p.z + Math.cos(a) * soiXa);
    camera.lookAt(p.x, p.y + 0.4, p.z);
  };
  function tick(): void {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (soi) datSoi();
    else if (mat) {
      // chụp headless: thời gian ảo có thể không trôi giữa các khung → mỗi khung ít nhất 1/30 s để chuyển ngôi xong
      const step = Math.max(dt, 1 / 30);
      mat.ngoi.update(step, camera, mat.third);
    } else controls.update();
    world.update(dt, character.root.position, camera.position);
    world.datGioNhatQuy(gioKhacNhatQuy(Date.now()), chiSoCanhGio(Math.floor(giayTrongNgayVN(Date.now()) / 3600))); // R-HUD-6 như app
    const p = character.root.position;
    ngayDem.update(dt, world.rooms.some((r) => inRect(r.floor, p.x, p.z)));
    if (bieuCam) {
      bieuCam.apply(dt, poseState);
      el('pick').textContent = `Biểu cảm: ${bieuCam.current.name}`;
    }
    vuon?.update(dt, poseState);
    if (!freeze) character.animate(dt, stateNow().mps / RUN_SPEED, stateNow());
    tn?.update(dt);
    choCa?.(dt);
    for (const npc of npcSet.npcs) {
      // như app: NPC nhìn nhân vật; `?thoai=<mã NPC>` giả đang thoại với NPC đó (chụp — V-266)
      npc.watch?.(character.root.position.x, character.root.position.z, query.get('thoai') === npc.id ? 'xem' : null, character.root.position.y);
      npc.update(dt);
    }
    // ?nhin-npc: tâm nhìn đặt ngay chỗ NPC → "người chơi" chắn trước mặt Lão Canh, ông đứng chờ mãi — dùng chỗ camera (V-292)
    town?.update(dt, camera, npcNhin ? camera.position : controls.target);
    dan?.update({ dt, player: controls.target, camera, covered: false });
    truc?.update(dt, camera.position);
    dong?.update(dt);
    hac?.update(dt);
    giang?.update(dt);
    if (bamNpc) nhinNpc();
    if (follow && town?.walker) {
      const d = town.walker.root.position.clone().sub(follow);
      camera.position.add(d);
      controls.target.add(d);
      follow.copy(town.walker.root.position);
    }
    renderer.render(scene, camera);
    acc += dt;
    frames++;
    if (first || acc > 0.5) {
      measure(first ? '—' : String(Math.round(frames / acc)));
      first = false;
      acc = 0;
      frames = 0;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

void boot();
