import * as THREE from 'three';
import './style.css';
import cursorArrow from './cursor/tro.svg?raw';
import cursorButton from './cursor/tro-nut.svg?raw';
import { installCursors } from './ui/cursor';
import { openTrialStore } from './bridge/browserStore';
import { FlutterBridge, getGarden, getMang, getNong, getProgress, hasFlutter } from './bridge/flutterBridge';
import { Colliders } from './collision/colliders';
import { GamePlay, type TableSeat } from './gamePlay';
import { troAm } from './ui/tro/troAm';
import { MAU_PHAO_CHUNG, thaPhao } from './ui/phaoChung';
import { Joystick } from './input/joystick';
import { attachCheDoNhap, troChuyenTrenThanh } from './input/cheDoNhap';
import { Keyboard } from './input/keyboard';
import { ChatRoom } from './chatRoom';
import { WalletRoom } from './walletRoom';
import { DoiQua } from './doiQua';
import { NhiemVu } from './nhiemVu';
import { NhiemVuHud, tenNpcMoiCanh } from './nhiemVuHud';
import { MuiTenDat } from './scene/muiTenDat';
import { AreaMapRoom } from './areaMapRoom';
import { OrbitCamera } from './input/orbitCamera';
import { attachPointerInput } from './input/pointers';
import { GroundPicker } from './input/tapToMove';
import { createDiscipleCharacter } from './player/discipleCharacter';
import { createPlayerCharacter } from './player/playerCharacter';
import { TrangPhuc } from './trangPhuc';
import { PlayerController, type MoveInput } from './player/controller';
import { npcInTalkRange, placeNpcs, showNearNpcs } from './player/npc';
import { apCuChiDi } from './player/npcDi';
import { TownNpcs } from './townNpcs';
import { TieuNhi } from './tieuNhi';
import { BiaNgam } from './biaNgam';
import { DanTranh } from './danTranh';
import { HOME_SCENE, loadScene, REGION_SCENES } from './scene/loadSpec';
import { HOME_FARM, HOME_TRIP, HOME_VILLAGE, isHomeScene, isHomeVillage } from './scene/placeNames';
import { createMapScroll } from './scene/banDo';
import { arrivalSpot, CHARGE_SECONDS, ringTrigger } from './scene/teleportLayout';
import { arrivalFor, buttonPortalAt, portalButtonText, portalVia } from './scene/portals';
import { viewDistance } from './scene/farMountains';
import { createStage, gpuName, MAX_PIXEL_RATIO, probeGpu } from './scene/renderer';
import { detailOf, FrameCap, pickTier, ResolutionGovernor, tierParam, TIERS } from './scene/quality';
import { isColorManaged, isSoft, withLookParam } from './scene/look';
import { addVignette } from './ui/vignette';
import { mergeStatic } from './scene/merge';
import { inRect, type Room } from './scene/rooms';
import { signText } from './scene/signAtlas';
import { buildWorld, buildWorldStepped, type StepTimes } from './scene/world';
import { waitHouses } from './scene/nhaModel';
import { CraneFlight, CraneRide, cameraPose, clearCraneParam, craneArrives, craneDeparts, craneHud, craneParams, dropCraneVeil, preloadCrane, uncoverVeil } from './cuoiHac';
import { NgoiMat, type SitPlace } from './ngoiMat';
import { el } from './ui/dom';
import { FpsCounter, NameTag } from './ui/hud';
import { MapHud } from './ui/mapHud';
import { JourneyHover } from './banDoHover';
import { ActionButtons } from './ui/actionButtons';
import { TalkButton } from './ui/dialogBox';
import { HopThoai } from './ui/hopThoai';
import { gonThoai } from './zones/thoaiGon';
import { SeatButton } from './ui/seatButton';
import { ExitButton } from './ui/exitButton';
import { HouseDoor, tapHitsHouse } from './vaoNha';
import { GuideButton } from './ui/guideButton';
import { ChoCa } from './choCa';
import { GuidePanel } from './ui/guidePanel';
import { GameHud } from './ui/gameHud';
import { gameGuide, gameSigns, miniGameSigns, signInRange, troSigns, type GameSign } from './zones/gameGuides';
import { TuVungTro } from './tuVungTro';
import { seatInRange, type SeatSpot } from './zones/seats';
import { addSeatGlow } from './scene/seatGlow';
import { LoadingScreen, nextPaint } from './ui/loadingScreen';
import { HINH_HUD, preloadHinh } from './ui/hinh';
import { JOURNEY_MAP, placeAt, placeScene, placeStates, type PlaceState } from './zones/journeyMap';
import { RingCharge } from './zones/ringCharge';
import { travelParams, type TravelHow } from './zones/cuoiHac';
import { ThanhCongCu } from './thanhCongCu';
import { MiniGames } from './miniGames';
import { PortalTrigger } from './zones/portal';
import { DIALOGS, DialogRunner, type Dialog, type DialogLine } from './zones/dialogs';
import { xungHo, xungHoDialog } from './zones/xungHo';
import { outfitForGender, setsForGender } from './zones/trangPhuc';
import { luuTen, nhanVatLucVao } from './gioiTinh';
import { MoDau, moDauLucVao, specMoDau } from './moDau';
import { specTruyen, Truyen } from './truyen';
import { theViecDau } from './ui/moDau';
import { moTheCanh, theCanhMo, theChuongKet } from './ui/theCanh';
import { CumChuong, datHuyHieuTen, haiChuongMo, moHaiChuong } from './ui/leBonChuong';
import { chuongKet } from './zones/truyen/theCanh';
import { VongHoc } from './vongHoc';
import { dauAnCua } from './zones/vongHoc';
import { theTienDo } from './zones/lopVungView';
import { LopHoc } from './lopHoc';
import { SachMauGhep } from './sachMauGhep';
import { chungChiDaCo, TEN_MAC_DINH } from './zones/lopHocView';
import { GIAO_TRINH_HSK12 } from './zones/giaoTrinh/hsk12';
import { BAI_HOC } from './zones/tuVung/bai';
import { napMoiCap, TU_VUNG } from './zones/tuVung/tu';
import { journeyLine } from './zones/tranSu';
import { TiengCanh } from './tiengCanh';
import { canhAm } from './ui/canhAm';
import { HomeDecor } from './homeDecor';
import { HomeGarden } from './homeGarden';
import { BaoQuat, measureCover, overviewView } from './baoQuat';
import { CayAn } from './scene/cayAn';
import { CayMo } from './scene/cayMo';
import { NongTrai } from './nongTrai';
import { gardenHudShown, gardenSpeed } from './zones/vuonHud';
import { NgayDem } from './ngayDem';
import { chiSoCanhGio, giayTrongNgayVN, gioKhacNhatQuy } from './zones/gioVN';
import { TuVatRoom } from './tuVat';
import { AnhVat } from './anhVat';
import { chupVat } from './scene/chupVat';
import { preloadHoanhPhi } from './scene/kien_truc/hoanh_phi';
import { lectureSpots } from './scene/kien_truc/hoc_duong';
import { BuoiGiang } from './buoiGiang';
import { ThayGiang } from './buoiGiangThay';
import type { MovingNpc } from './player/npc';
import { PhimE } from './phimE';
import { ganPhim } from './ui/phimNho';

// style.css đã vào (import chạy trước thân module) → tắt khối CSS che tạm trong <head> của index.html (L-25, R-MAN-2)
document.documentElement.classList.add('css-san');
// con trỏ hoạt hình nhúng sẵn (L-9) — đặt sớm nhất, trước cả màn tải
installCursors(cursorArrow, cursorButton);

/** Nhãn tên cao hơn đỉnh búi tóc đệ tử (~2,2 m) một chút. */
const NAME_TAG_HEIGHT = 2.5;

async function boot(): Promise<void> {
  // mỗi vùng một cảnh: ?vung=<mã> (không có = tông môn); về nhà: ?tu=<mã vùng vừa rời> (R-HANH-2);
  // qua cổng đi bộ: ?qua=<mã cảnh vừa rời> (R-HANH-4)
  const params = new URLSearchParams(location.search);
  // tiến độ học: Flutter giữ; không khoá vùng (R-HANH-1). Hỏi song song với nạp font.
  const progressAsk = getProgress();
  const flutterAsk = hasFlutter(); // không có Flutter → Văn tiền chế độ thử trong trình duyệt (R-TIEN-7)
  const trialAsk = flutterAsk.then((f) => (f ? null : openTrialStore()));
  // người chơi mới (R-LANG-3/4): chưa mở đầu → tỉnh dậy ở gian trong nhà mình — moDau.ts
  const moDauVao = await moDauLucVao(location.search, progressAsk, trialAsk);
  const SCENE = loadScene(moDauVao.canh ?? params.get('vung'));
  const SCENE_FILE = SCENE.file;
  const isHome = SCENE.id === HOME_SCENE;
  // ?look=cu — ép kiểu nhìn cũ để so trước / sau (Canvas 3D, đo); đang mở đầu: Trưởng làng chờ ngoài cổng ngõ
  // Hồi 1 (V-363): máy mới chưa qua cổng → Quy Thừa Tướng ở Cổng Học Viện (R-NPC-16) — truyen.ts
  const spec = await specTruyen(specMoDau(withLookParam(SCENE.spec, params.get('look')), SCENE.id, moDauVao.dangMoDau), SCENE.id, trialAsk);
  // màn tải che tới khung hình đầu (R-MAN-2); tiến độ theo các bước dựng thật
  const loading = new LoadingScreen(spec.site);
  loading.progress(10);
  // giới tính + tên nhân vật chính (R-NV-1…8): `?gioi=` / `?ten=` ép · đã lưu · máy mới → màn Chọn đệ tử (ở lại làm màn tải) — gioiTinh.ts
  const nhanVatAsk = nhanVatLucVao(location.search, progressAsk, trialAsk, loading);
  const genderAsk = nhanVatAsk.then((v) => v.gioi);
  // đo thời gian dựng (kế hoạch cưỡi hạc NV1) — `?debug` in bảng ms từng bước
  const laps: [string, number][] = [['bat-dau', performance.now()]];
  const lap = (name: string): void => void laps.push([name, performance.now()]);
  // model nhân vật nạp song song với font (cưỡi hạc: nhân vật ngồi trên hạc ngay khi bay)
  const characterAsk = genderAsk.then((g) => createPlayerCharacter(params.get('nhan-vat'), g));

  const canvas = el<HTMLCanvasElement>('stage');
  // mức đồ hoạ theo máy + độ nét động (R-HIEU-1): chọn trước khi tạo WebGL (khử răng cưa chỉ đặt được lúc tạo)
  const gpu = probeGpu();
  // ?muc=cao|vua|thap — ép mức để đo (kế hoạch 2026-11-14-canh-dep), không có = tự chọn theo máy
  const tier = tierParam(params.get('muc')) ?? pickTier(gpu, (navigator as Navigator & { deviceMemory?: number }).deviceMemory);
  const tierSpec = TIERS[tier];
  const maxRatio = Math.min(window.devicePixelRatio || 1, tierSpec.maxRatio, MAX_PIXEL_RATIO);
  const governor = new ResolutionGovernor(Math.min(tierSpec.minRatio, maxRatio), maxRatio);
  const frameCap = new FrameCap(); // tối đa 60 fps; không gánh nổi → 30 đều (R-HIEU-2)
  const { renderer, scene, camera } = createStage(canvas, spec.camera.fov, viewDistance(spec), {
    antialias: tierSpec.antialias,
    ratio: maxRatio,
    colorManaged: isColorManaged(spec.look),
  });
  // tới bằng hạc (`?den=hac`, R-HANH-5): bay trên biển mây trong lúc cảnh thật dựng ngầm — màn tải mờ ngay khi cảnh bay hiện
  preloadCrane(params); // model hạc (design/models/hac.glb) nạp sớm, cả khi cất cánh lát nữa; thiếu file → hạc khối
  const flight = craneArrives(params) ? new CraneFlight(renderer, spec, params, detailOf(tier), isColorManaged(spec.look)) : null;
  if (!flight) dropCraneVeil(); // màn mây của index.html chỉ khi thật sự bay (cùng điều kiện — phòng lệch)
  if (flight) {
    void flight.started.then(() => loading.done());
    void characterAsk.then((c) => flight.setRider(c));
  }
  // Biển hiệu, bảng phấn vẽ chữ lên canvas, nên phải nạp font trước khi dựng cảnh.
  // biển / tên nơi chỉ tiếng Việt (R-HUD-4) — chữ Hán chỉ còn ở nội dung học
  const hanText = [...(spec.lessons.radicals ? TU_VUNG.map((t) => t.han) : []), signText(spec)].join('');
  await Promise.allSettled([
    // nạp đủ các mặt chữ Lora (Latin + tiếng Việt) theo chữ thật trên biển
    document.fonts.load('700 72px Lora', `Aa${signText(spec)}`),
    preloadHoanhPhi(), // ảnh hoành phi (biển tên công trình) giải mã sẵn — biển vẽ vào ảnh chung lúc dựng cảnh
    document.fonts.load('700 13px "Be Vietnam Pro"'),
    document.fonts.load('700 52px "Han Serif"', hanText || '字'),
    preloadHinh(HINH_HUD), // hình minh hoạ HUD đợt 1 (2026-11-16.2) giải mã sẵn dưới màn tải — nút hiện hình ngay
  ]);
  let progress = await progressAsk;
  const trial = await trialAsk;
  const nvVao = await nhanVatAsk;
  const gioi = nvVao.gioi;
  let tenMinh = nvVao.ten; // đổi được ở Sổ › Thành tích (R-NV-8)
  loading.progress(30);
  lap('font');
  await nextPaint();

  const clock = new THREE.Clock();
  const colliders = new Colliders();
  const steps: StepTimes = new Map();
  // đang bay: dựng chia bước, nhường khung cho cảnh bay (R-HANH-5); thường: một mạch dưới màn tải như cũ
  const world = flight
    ? await buildWorldStepped([scene, colliders, spec, {}, detailOf(tier)], () => new Promise((r) => requestAnimationFrame(() => r())), 10, steps, (k) => flight.progress(k * 0.7))
    : buildWorld(scene, colliders, spec, {}, detailOf(tier), steps);
  lap('canh');
  // tối nhẹ mép màn (CSS); mức Thấp bỏ — trình duyệt vẫn phải ghép thêm một lớp phủ cả màn (R-HIEU-1)
  const vignette = isSoft(spec.look) && detailOf(tier) >= 1 ? addVignette(canvas, spec.look.vignette, spec.look.vignetteColor) : null;
  // ngày đêm theo giờ VN (R-NGAY-1…3); ?gio=21 ép giờ, ?gio=17&toc=60 tua nhanh
  const ngayDem = new NgayDem(world.dayNight, spec, params, vignette);
  const problems = SCENE.problems;
  if (problems.length) console.warn(`Đặc tả cảnh (${SCENE_FILE}):\n- ${problems.join('\n- ')}`);
  loading.progress(80);

  // gấu khối (player/blockCharacter.ts) vẫn giữ làm bản dự phòng, cùng hợp đồng Character
  const character = await characterAsk;
  lap('nhan-vat');
  // về nhà từ một vùng: đứng trước cột của vùng đó, ngoài vòng, nhìn vào cột (R-HANH-2)
  // qua cổng đi bộ: đứng ở chỗ của cổng dẫn về cảnh vừa rời; không có cổng về → chỗ xuất phát (R-HANH-4)
  // map Nông trại cũ gộp vào khu nhà (V-335, R-LANG-2): `?vung=nong-trai` / `?qua=nong-trai` → đứng ở khu chuồng
  const oldFarm = (SCENE.aliasOf === HOME_FARM || params.get('qua') === HOME_FARM) && spec.farm.arrive;
  const viaGate = arrivalFor(spec.portals, params.get('qua')) ?? (oldFarm ? { at: oldFarm.at, rotY: (oldFarm.rotY * Math.PI) / 180 } : undefined);
  // `player.arriveAtStart` (trấn): về bằng vòng trận cũng đứng ở chỗ xuất phát — cổng trấn (V-39)
  const ringBack = isHome && params.has('tu') && spec.teleport.enabled && !spec.player.arriveAtStart;
  const back = viaGate ?? (ringBack ? arrivalSpot(spec.teleport) : undefined);
  // ?dung=x,z — thử trên trình duyệt: đứng sẵn ở (x, z) (vd. cạnh bàn cờ ?dung=-22,36.5)
  const dung = (params.get('dung') ?? '').split(',').map(Number);
  const [sx, sz] = back ? back.at : dung.length === 2 && dung.every(Number.isFinite) ? dung : spec.player.start;
  character.root.position.set(sx, 0, sz);
  scene.add(character.root);
  // trang phục đang mặc (R-TP-6): đọc lúc khởi động, sau `resume` (trangPhuc.ts)
  const phuc = new TrangPhuc(character, trial, gioi);
  void phuc.tai();
  const player = new PlayerController(character, colliders, world.surface);
  player.snapToGround();
  const groundAt = (x: number, z: number): number => world.surface.heightAt(x, z);

  // thầy đứng trên bục giảng (đệ tử áo xà lam, đứng yên)
  for (const room of world.rooms) {
    if (!room.teacher) continue;
    const t = createDiscipleCharacter({ robe: '#3f5fa0', trim: '#2b5446' });
    t.root.position.set(room.teacher.x, room.teacher.y, room.teacher.z);
    t.facing.rotation.y = room.teacher.rotY;
    scene.add(t.root);
    // thầy không cử động → gộp ~25 khối thành vài khối theo màu (ngân sách ≤ 150 draw call)
    mergeStatic(t.root, new Set());
  }
  // NPC đứng tại chỗ, giữ hướng đặc tả (R-NPC-1)
  const npcSet = await placeNpcs(scene, colliders, spec.npcs, groundAt);
  if (npcSet.problems.length) console.warn(npcSet.problems.join('\n'));
  for (const n of npcSet.npcs) apCuChiDi(n); // NPC đi / phục vụ theo chuẩn cử chỉ (R-NPC-15)
  lap('npc');
  flight?.progress(0.8);
  const roomAt = (x: number, z: number): Room | undefined => world.rooms.find((r) => inRect(r.floor, x, z));

  /* ---------- bài học: nút nổi trên vật + chạm vật (R-VUNG-1/2/3) ---------- */
  let paused = false; // đang mở bài học: nhân vật đứng yên
  let mapOpen = false; // bản đồ truyền tống đang mở: đứng yên, chỉ nhận chạm (R-HANH-2)
  let talking = false; // đang hội thoại với NPC: đứng yên (R-NPC-2)
  let onMapTap = (_x: number, _y: number): void => {};
  // nút quay lại của máy: bản đồ đang mở thì đóng (R-HANH-2); gán ở phần bản đồ bên dưới
  let mapBack = (): boolean => false;
  // phím E = nút nổi đang chọn (R-DIEU-10, V-316); dựng ở phần cổng bên dưới
  let phimE: PhimE | null = null;
  let houseDoor: HouseDoor | null = null; // chạm nhà chính để vào (R-NHA-1, V-96) — vaoNha.ts, dựng ở phần cổng
  let ride: CraneRide | null = null; // cưỡi hạc: cất cánh (trang cũ) / hạ cánh (trang mới) — R-HANH-5
  let thanh: ThanhCongCu | null = null; // thanh công cụ (R-THANH-1/2) — thanhCongCu.ts, dựng ở phần truyền tống
  let covered = false; // màn bài học Flutter đang che cảnh → ngừng vẽ (docs/bridge.md)
  const closeLesson = (): void => {
    paused = false;
    covered = false;
    void getProgress().then((p) => {
      if (p) {
        progress = p;
        learnedLessons = new Set(p.lessons);
        walletRoom.sync(p); // về từ Tạp hoá: ví "−n" (R-TIEN-4)
      }
      void garden?.load(false); // Tạp hoá có thể vừa bán hạt vào túi (R-VUON-9); không báo lại luống chín
      void nong?.load(); // nông trại: qua ngày khi app ở nền (R-NONG-2)
      void tuVat?.load(); // học từ vật: buổi học / app vừa nhặt thêm từ (R-VAT-7)
      void lopHoc.load(); // khoá học: sang ngày thi lại (R-LOP-4)
      void sachMau.load(); // trang phục: đồ đang mặc (R-TP-6)
    });
  };
  // bảng gỡ lỗi: ?debug (trình duyệt) hoặc Flutter gửi `debug` (bản debug của app)
  const fps = new FpsCounter(new URLSearchParams(location.search).has('debug'));
  // `?debug`: cho công cụ đo (`npm run bench -- --tam-giac`) đọc cảnh — chỉ gỡ lỗi, không dùng trong app
  if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __hocXa: { scene, camera } });
  const TIER_NAME = { cao: 'Cao', vua: 'Vừa', thap: 'Thấp' } as const;
  const showInfo = (): void =>
    fps.setInfo(
      `${gpuName(renderer)} · ${TIER_NAME[tier]} ${renderer.getPixelRatio()}× · ${frameCap.fps} fps · ${renderer.domElement.width}×${renderer.domElement.height}${ngayDem.label ? ` · ${ngayDem.label}` : ''}`,
    );
  showInfo();
  // dừng hẳn vòng lặp khi app xuống nền (Flutter gửi `lifecycle`) hoặc tab bị ẩn — đỡ tốn pin (mốc 4)
  let appHidden = false;
  let running = true;
  // tiếng cảnh (V-354): nền theo vùng (R-AM-10) + con vật kêu (R-AM-9: trâu, dê ở làng; gà, bò nông trại) — tiengCanh.ts
  const tiengCanh = new TiengCanh(SCENE.id, () => [
    ...(spec.langQue.enabled ? spec.langQue.animals.map((a) => ({ loai: a.kind, x: a.x, z: a.z })) : []),
    ...(world.farm ? (['ga', 'bo'] as const).flatMap((k) => world.farm?.animals()[k].map((p) => ({ loai: k, x: p.x, z: p.z })) ?? []) : []),
  ]);
  let town: TownNpcs | null = null; // Tiểu Líu Lo + Lão Canh — dựng bên dưới (townNpcs.ts)
  let tieuNhi: TieuNhi | null = null; // tiểu nhị mang trà (R-TRA-1) — dựng bên dưới (tieuNhi.ts)
  let biaNgam: BiaNgam | null = null; // ngâm đọc bia Vườn Bia (R-AM-8) — biaNgam.ts
  let danTranh: DanTranh | null = null; // nhạc công bục đàn Quảng Trường (R-NPC-9, R-AM-2) — danTranh.ts
  let mini: MiniGames | null = null; // trò nhỏ Đàn cầm (V-66 B4, V-360) — miniGames.ts; chỉ cảnh có `miniGames`
  let tro: TuVungTro | null = null; // trò từ vựng 2D (V-262) — tuVungTro.ts; chỉ cảnh có `troTuVung`
  let tuVat: TuVatRoom | null = null; // học từ vật (R-VAT-1…7) — tuVat.ts, dựng sau nông trại
  let nong: NongTrai | null = null; // nông trại Nhà của ta (V-114) — nongTrai.ts; chỉ cảnh có `farm`
  const setRunning = (): void => {
    const want = !appHidden && !document.hidden;
    if (want === running) return;
    running = want;
    town?.setRunning(want); // tiếng mõ im khi nền / tab ẩn (R-AM-1)
    danTranh?.setRunning(want); // tiếng đàn cũng vậy (R-AM-2)
    biaNgam?.setRunning(want); // ngâm bia (R-AM-8)
    mini?.setRunning(want); // tiếng đàn cổ cầm (R-AM-3)
    canhAm()?.setRunning(want); // tiếng cảnh thu thật (R-AM-3/4/9/10)
    if (want) {
      clock.getDelta(); // bỏ khoảng thời gian đã dừng
      requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', setRunning);
  const bridge = new FlutterBridge({
    onResume: (stand) => {
      closeLesson();
      void phuc.tai(); // màn Flutter có thể đã đổi đồ đang mặc (R-TP-6)
      // "Xuất định" → nhân vật đang ngồi đứng dậy (R-HANH-3)
      if (stand && player.isSitting) player.toggleSit();
    },
    onVisible: (visible) => {
      appHidden = !visible;
      buoiGiang?.nen(!visible); // buổi giảng: xuống nền → tạm dừng (R-AM-6)
      setRunning();
    },
    onDebug: (on) => fps.setEnabled(on),
    onBack: (): boolean => !!buoiGiang?.back() || doiQua.back() || sachMau.back() || walletRoom.back() || lopHoc.back() || !!tuVat?.back() || mapBack() || !!decor?.back() || (gamePlay.active && (gamePlay.stand(), true)) || !!mini?.back() || !!tro?.back(), // nút quay lại: đóng lớp phủ, rồi rời bàn / tiệc / đàn
  });

  /* ---------- tĩnh toạ / chỗ ngồi: chỉ tư thế ngồi + góc toàn cảnh (R-DIEU-7 — cuộn Tĩnh toạ bỏ V-288) ---------- */
  // Bài học là lớp riêng của người học (theo tiến độ của họ) — cảnh không đổi theo tiến độ (R-VUNG-1).
  let learnedLessons = new Set(progress?.lessons ?? trial?.wallet.lessons ?? []); // chế độ thử: bài đã mở bảng HTML (R-TIEN-7)
  /** từ đã học = từ của các bài đã học (R-TU-1) */
  const learnedWords = (): Set<string> => new Set([...BAI_HOC, ...GIAO_TRINH_HSK12].filter((b) => learnedLessons.has(b.id)).flatMap((b) => b.tu)); // + giáo trình thầy vùng (V-353)
  let onSeat = false; // ngồi bằng nút nổi "Ngồi" / "Vào bàn" (R-NGOI-1)
  let seatStudy = false; // bồ đoàn khu tự học Tàng Thư Các: góc như Tĩnh toạ (R-VA-4)
  let seatHold: Pick<SeatSpot, 'hold' | 'rail'> = {}; // vật cầm / lan can ở chỗ ngồi khi nhìn từ mắt (R-NGOI-1, R-VA-4)
  let miniSeated = false; // ngồi đàn cầm (V-66 B4): camera ngôi 3 (không góc toàn cảnh)
  /** Chỗ đang ngồi cho góc camera (R-DIEU-7): bàn chơi · chỗ ngồi · Tĩnh toạ / bồ đoàn khu tự học. */
  const sitPlace = (): SitPlace => {
    const g = gamePlay.seatedAt;
    if (g) return { kind: 'ban-choi', ...g };
    if (onSeat && !seatStudy) return { kind: 'ngoi', ...seatHold };
    return { kind: 'on' };
  };
  /** Mỗi khung: ngồi → camera góc toàn cảnh; đứng dậy → camera về ngôi 3 (R-DIEU-7). */
  const meditate = (): void => {
    if (miniSeated && !player.isSitting) {
      miniSeated = false; // đứng dậy khỏi đàn: camera về như trước (V-66 B4)
      orbit.sit(false);
    }
    if (!player.isSitting) {
      onSeat = false;
      seatStudy = false;
      if (ngoiMat.seated) ngoiMat.stand(); // đứng dậy: camera trượt về ngôi 3 như trước khi ngồi (R-DIEU-7)
      tieuNhi?.stand(); // tiểu nhị quay về / chén mất (R-TRA-1)
      return;
    }
    if (miniSeated) return; // đàn cầm: camera ngôi 3 (R-CAM-1)
    if (!ngoiMat.seated) ngoiMat.sit(sitPlace()); // mọi kiểu ngồi: góc toàn cảnh (R-DIEU-7, R-NGOI-1, R-GIAO-1 — V-181)
  };
  // ngồi → góc toàn cảnh nghiêng (bàn chơi: sau lưng ngắm bàn) (ngoiMat.ts — V-181)
  const ngoiMat = new NgoiMat(character, spec.camera);
  /** camera phụ: OrbitCamera (ngôi 3) và bàn chơi vẽ vào đây, `ngoiMat` trộn ra camera thật */
  const tpCam = new THREE.PerspectiveCamera(spec.camera.fov, 1, 0.1, 10);

  /* ---------- chỗ ngồi (R-NGOI-1): nút nổi "Ngồi" / "Vào bàn"; nút Ngồi ôn ngồi tại chỗ ---------- */
  type SeatPick = TableSeat | SeatSpot;
  let seatList: SeatPick[] | null = null; // dựng lần đầu cần (gamePlay khai báo bên dưới)
  const seatSpots = (): SeatPick[] =>
    (seatList ??= [
      ...gamePlay.seatSpots(),
      ...world.seats.map((s) => ({ ...s, kind: 'ngoi' as const })),
      ...(mini?.seatSpots() ?? []), // "Ngồi đàn" (R-CAM-1)
    ]);
  /** Ngồi chỗ của trò Trúc Lâm (V-66 B4): camera ngôi 3 lùi / ngẩng theo trò, không góc từ mắt. */
  const sitMini = (s: { x: number; y: number; z: number; rotY: number }, view: { dist: number; pitch: number; side?: number }): void => {
    if (player.isSitting) return;
    onSeat = true;
    seatStudy = false;
    seatHold = {};
    miniSeated = true;
    player.moveTarget = null;
    player.position.set(s.x, s.y, s.z);
    character.facing.rotation.y = s.rotY;
    player.toggleSit();
    orbit.sit(true);
    orbit.yaw = s.rotY - Math.PI + (view.side ?? 0);
    orbit.dist = view.dist;
    orbit.pitch = view.pitch;
  };
  const sitAt = (spot: SeatPick): void => {
    if (player.isSitting) return;
    if (!('table' in spot) && mini?.sit(spot)) return; // "Ngồi đàn" (R-CAM-1)
    onSeat = true;
    seatStudy = !!spot.study;
    seatHold = 'table' in spot ? {} : { hold: spot.hold, rail: spot.rail };
    if ('table' in spot) {
      gamePlay.sitAt(spot); // ghế bàn chơi (R-GIAO-1)
      return;
    }
    // án thư / bàn trà (R-VA-4)
    player.moveTarget = null;
    player.position.set(spot.x, spot.y ?? player.position.y, spot.z);
    character.facing.rotation.y = spot.rotY;
    orbit.yaw = spot.rotY - Math.PI; // camera sau lưng, nhìn về án
    player.toggleSit(); // nhìn từ mắt: `meditate` gọi ngoiMat.sit (R-NGOI-1)
    tieuNhi?.sit(spot); // chỗ trong trà lâu → tiểu nhị mang trà (R-TRA-1)
    if (spot.swing) swingRide = { ride: spot.swing, x: spot.x, z: spot.z }; // xích đu (R-NHA-8)
    swingRide?.ride.sit(true);
  };
  /** Xích đu đang ngồi (R-NHA-8): người ngồi theo ván mỗi khung; đứng dậy → ván lắc tắt dần. */
  let swingRide: { ride: NonNullable<SeatSpot['swing']>; x: number; z: number } | null = null;
  const followSwing = (): void => {
    if (!swingRide) return;
    if (!player.isSitting) {
      swingRide.ride.sit(false);
      swingRide = null;
      return;
    }
    const o = swingRide.ride.offset();
    player.position.x = swingRide.x + o.x;
    player.position.z = swingRide.z + o.z;
  };
  const seatButton = new SeatButton<SeatPick>((spot) => sitAt(spot));
  const choCa = new ChoCa(scene, world.feeds, spec.water, groundAt, player); // cho cá ăn ở thuỷ tạ Mặc Trì (R-AO-1, V-317)
  const seatGlow = addSeatGlow(scene, spec.lanternStyle.trim);
  // Nhà của ta: trang trí tự do + nút "Trang trí" (R-NHA-2/3/4/6/7 — V-69, thiết kế 2026-11-15.42) — chỉ cảnh có `decorArea`
  const decor: HomeDecor | null = spec.decorArea
    ? new HomeDecor({
        scene,
        sceneId: SCENE.id,
        colliders,
        spec,
        groundY: groundAt,
        pick: (x, y) => picker.pick(x, y),
        save: (items): Promise<boolean> => bridge.setHome(items),
        coins: () => progress?.coins ?? 0,
        trial,
        onMode: (on) => {
          player.moveTarget = null;
          joystick.end();
          baoQuat.set('trang-tri', on); // ẩn người + camera nâng ~55° (R-NHA-6, 4B; V-147)
        },
      })
    : null;
  await decor?.load();

  /* ---------- điều khiển ---------- */
  const orbit = new OrbitCamera(spec.camera);
  // Trang trí / Kho nông trại: ẩn người + camera cố định theo khu, fit phần màn không bị dải kho che, ẩn cây che (V-147, V-182, V-191)
  if (params.has('debug')) Object.assign(window, { __hocXaCam: orbit }); // gỡ lỗi / chụp màn: xoay camera (yaw, pitch, dist)
  const ov = spec.camera.overview;
  const baoQuat = new BaoQuat(character, orbit, (src) => overviewView(spec, src), {
    trees: new CayAn(scene),
    hideMargin: ov.hideTrees ? ov.hideMargin : -1,
    cover: () => measureCover(document),
  });
  const joystick = new Joystick(el('joy'), el('knob'), el('joyGhost'));
  attachCheDoNhap(); // máy tính chuột: ẩn joystick gợi ý, thanh công cụ sang trái (R-DIEU-1, R-THANH-1)
  const picker = new GroundPicker(camera, world.ground);
  // trò chuyện kênh chung (R-CHAT-1..3, thiết kế 2026-11-14.9) — tên NPC lấy từ dữ liệu hội thoại
  const chat = new ChatRoom((id) => dialogFor(id));
  // Space nhảy, F chào, C ngồi ôn (R-DIEU-6, R-DIEU-7); đang học / màn tải thì bỏ qua
  const keyboard = new Keyboard((a, key) => {
    if (a === 'back') {
      if (buoiGiang?.back()) return; // buổi giảng: Esc = bảng "Dừng buổi học?" (R-LOP-8)
      if (!nvHud.back() && !lopHoc.back() && !tuVat?.back() && !mapBack() && !decor?.back() && !garden?.back() && !mini?.back()) gamePlay.stand(); // Esc: đóng bảng / thoại / bản đồ, không có thì rời bàn / tiệc / đàn (R-GIAO-1)
      return;
    }
    // M / H / G / B / J: thanh công cụ (R-THANH-1; luật ẩn / ngồi / nhảy ở zones/thanhCongCu.ts); G rồi 1…8: biểu cảm.
    if (a === 'tool') {
      if (key === 'm' && closeMap()) return; // M khi bản đồ truyền tống đang mở → đóng (R-HANH-6)
      return void thanh?.key(key);
    }
    if (a === 'digit') {
      if (thanh?.digit(Number(key))) return; // G rồi số: biểu cảm
      return void garden?.key(Number(key)); // vòng công cụ đang mở: 1…6 chọn ô / loại hạt (V-73)
    }
    if (a === 'map') {
      areaMap.toggle(); // N: mở / đóng bản đồ lớn (R-BANDO-5)
      return;
    }
    if (paused || loading.active || mapOpen || talking || decor?.active || garden?.active) return;
    if (a === 'quest') return void nvHud.toggleSo(); // L: sổ nhiệm vụ (R-NHIEM-11)
    if (a === 'chat') {
      if (!gamePlay.active) chat.open(); // Enter: mở ô nhập (gửi do ô nhập tự lo)
      return;
    }
    if (a === 'walk') return void nong?.walkKey(); // T: dắt đi dạo / thả về (R-NONG-20)
    if (a === 'jump') player.jump();
    else if (a === 'bow') player.bow();
    else if (a === 'seat') {
      if (garden?.use()) return; // gần luống: E = mở vòng công cụ (R-VUON-2, V-73)
      if (nong?.use()) return; // cạnh chuồng / bến / giàn: E = nút nổi nông trại (R-NONG-1)
      phimE?.bamE(); // E = nút nổi đang chọn: Nói chuyện / vào trò / Ngồi / Cách chơi / cổng — gần nhất, NPC có "!" "?" trước (R-DIEU-10)
    } else player.toggleSit(); // C: ngồi ôn tại chỗ (R-DIEU-7)
  }, (key, e) => nvHud.key(key) || !!buoiGiang?.key(key) || doiQua.key(key) || sachMau.key(key) || lopHoc.key(key, e.shiftKey) || !!decor?.key(key) || !!tuVat?.key(key, e.shiftKey, e.code)); // trang trí: Q E R Enter Esc Delete (R-NHA-6); học từ: phím số bong bóng, phím thẻ / Sổ từ (R-DIEU-9)
  attachPointerInput(canvas, {
    joystick,
    orbit,
    onJoystickStart: () => (player.moveTarget = null),
    tapOnly: () => mapOpen || areaMap.open || talking || gamePlay.active || chat.typing, // ngồi chơi: chạm là chạm bàn (R-GIAO-1, R-DIEU-1)
    lookMode: () => ngoiMat.seated, // ngồi: kéo = xoay quanh chỗ ngồi, chụm không zoom (R-DIEU-7, R-DIEU-1)
    onLook: (dx, dy) => ngoiMat.drag(dx, dy),
    noJoystick: () => !!decor?.active || !!garden?.active, // trang trí: kéo đâu cũng xoay camera (R-NHA-2)
    decorDrag: decor
      ? { start: (x, y, mouse) => decor.dragStart(x, y, mouse), move: (x, y) => decor.dragMove(x, y), end: () => decor.dragEnd(), hover: (x, y) => decor.hoverAt(x, y) }
      : undefined, // kéo / di chuột món trang trí (R-NHA-6)
    onTap: (x, y) => {
      if (mapOpen) {
        onMapTap(x, y);
        return;
      }
      if (buoiGiang?.tap(x, y, camera)) return; // buổi giảng: chạm ô trên bảng / chạm để bỏ qua (R-LOP-8/9)
      if (chat.close()) return; // đang gõ: chạm cảnh = đóng ô nhập
      if (decor?.tap(x, y)) return; // trang trí: chạm món = nhấc, đang cầm = đặt (chuột) / dời tới (chạm) — R-NHA-6
      // bảng vườn rau mở: chạm cảnh = đóng bảng; chạm luống = vòng công cụ (V-73; vườn không rào: từ xa tự đi tới — V-82); chạm trúng nhà chính → không dò luống sau nhà
      const gp = garden?.picks ? picker.pick(x, y) : null;
      const onHouse = !!gp && !!houseDoor && tapHitsHouse(picker.hitsBox(x, y, houseDoor.box), gp.distanceTo(camera.position));
      if (garden?.tap(onHouse ? null : gp)) return;
      if (paused || talking) return;
      if (nong?.tap(picker.pick(x, y), x, y)) return; // chạm gà / bò → thẻ con, thùng thức ăn → bảng thùng, ao cá → bảng ao (R-NONG-9/14/15)
      if (gamePlay.tap(x, y, camera)) {
        gamePlay.takePlayed();
        return; // đang ngồi chơi: chạm vào bàn, không đi (R-GIAO-1)
      }
      // chạm nhà chính (mái / tường / cửa): trong vòng sáng → vào; xa → tự đi tới vòng rồi vào (R-NHA-1, V-96)
      if (houseDoor && tapHitsHouse(picker.hitsBox(x, y, houseDoor.box), picker.pick(x, y)?.distanceTo(camera.position) ?? null) && houseDoor.tapHouse()) return;
      if (tuVat?.tap(picker.pick(x, y))) return; // chạm vật có bong bóng → thẻ từ; thẻ mở → đóng (R-VAT-3)
      // chạm mặt sân không làm nhân vật đi nữa — chỉ joystick / phím (R-DIEU-2, 2026-11-13)
    },
  });

  // không báo tên khu: chip tên nơi + nút góc nhìn bỏ (R-HUD-1), thẻ tên khu giữa màn bỏ (R-HUD-3) — 2026-11-13

  /* ---------- nút hành động (R-DIEU-6/7) + hội thoại NPC (R-NPC-2) — thiết kế 2026-11-13.9 ---------- */
  const actions = new ActionButtons({
    jump: () => player.jump(),
    bow: () => player.bow(),
    sit: () => player.toggleSit(), // Thiền: luôn tại chỗ (R-DIEU-7)
  });
  let runner: DialogRunner | null = null;
  const chonThoai = (i: number): DialogLine | null => {
      const c = runner?.current?.choices[i];
      if (c?.action === 'journey') afterSay = () => say('tran-su', journeyLine(progress && { words: progress.words.length, lessons: progress.lessons.length }, JOURNEY_MAP.places, REGION_SCENES), () => {}); // R-NPC-5
      if (town?.handles(c)) afterSay = () => town?.act(c); // cho Tiểu Líu Lo, hỏi giờ Lão Canh (R-NPC-6, R-NPC-7)
      if (c && lopHoc.handles(c)) afterSay = () => lopHoc.act(c); // lớp học: chọn cấp / buổi / kiểm tra (R-LOP-2)
      if (c && sachMau.handles(c)) afterSay = () => sachMau.act(c); // Tô đại nương mở Sách mẫu trang phục (R-TP-7)
      if (c && walletRoom.handles(c)) afterSay = () => walletRoom.act(c); // Phúc đại thúc mở Tạp hoá (R-TIEN-6)
      if (c?.action === 'cho-que' && garden) afterSay = () => void garden.openCho(c.sap); // NPC sạp mở bảng Chợ quê đúng tab (R-LANG-5)
      if (c?.action === 'tro' && c.tro) afterSay = troChon(c.tro, !!c.troCach); // chủ trò Long Cung: Chơi / Cách chơi (V-264, R-TRO-1)
      if (c && doiQua.handles(c) && runner) { const { npc, name } = runner.dialog; afterSay = () => void doiQua.act(c, npc, name); } // chủ trò: Đổi quà (R-DIEM-5)
      const nvSau = runner ? nhiemVu.chon(c, runner.dialog.npc) : null; // nhiệm vụ: mục tiêu, trả chương, việc phụ, câu đố (R-NHIEM-1…7)
      if (nvSau) afterSay = nvSau;
      const trSau = runner ? truyen.chon(c, runner.dialog.npc) : null; // truyện Hồi 1: chấm, hết phần, chọn viện, hỏi / chào (R-TRUYEN-*)
      if (trSau) afterSay = trSau;
      const sau = runner?.choose(i) ?? null;
      if (runner) truyen.hien(runner.dialog.npc, sau); // câu tiếng Trung có âm tự phát (R-AM-11)
      return sau;
  };
  const dongThoai = (): void => {
      runner?.close();
      runner = null;
      talking = false;
      const then = afterSay;
      afterSay = null;
      then?.();
  };
  const dialogBox = new HopThoai(chonThoai, dongThoai); // thoại gọn kiểu bong bóng (R-NPC-2, V-315)
  const startTalk = (d: Dialog): void => {
    nhiemVu.gap(d.npc); // đã gặp NPC (R-NHIEM-3)
    runner = new DialogRunner(d);
    talking = true;
    player.moveTarget = null;
    joystick.end();
    const dau = runner.start();
    dialogBox.open(d, dau);
    truyen.hien(d.npc, dau); // câu tiếng Trung có âm tự phát (R-AM-11)
  };
  // thoại gọn (V-315): câu chào xoay vòng, ≤ 3 nút, nhiệm vụ chỉ khi NPC có việc — zones/thoaiGon.ts
  let lanChao = 0;
  let epViec: 'khong' | null = null; // chụp so: ép "không có việc" (`__hocXaThoai.mo(id, 'khong')`)
  const moiNoiGon = (d: Dialog): Dialog => truyen.them(xungHoDialog(gonThoai(d, epViec ? null : nhiemVu.viecTai(d.npc), lanChao++), gioi));
  // Hồi 1 (V-363): NPC có cảnh truyện đang chờ → mở thẳng cảnh (R-TRUYEN-5) — truyen.ts
  const moiNoi = (d: Dialog): void => {
    if (!truyen.moTai(d.npc)) startTalk(moiNoiGon(d));
  };
  const talk = new TalkButton(moiNoi);
  // thử tay / chụp so (V-315): `__hocXaThoai.mo('tieu-nhi')` — đứng trước NPC rồi mở thoại như bấm "Nói chuyện"
  (window as unknown as Record<string, unknown>).__hocXaThoai = {
    mo: (id: string, ep?: 'khong'): boolean => {
      const n = npcSet.npcs.find((x) => x.id === id);
      const d = dialogFor(id);
      if (!n || !d) return false;
      const p = n.root.position;
      const yaw = THREE.MathUtils.degToRad(spec.npcs.find((x) => x.id === id)?.rotY ?? 0);
      player.position.set(p.x + Math.sin(yaw + 0.6) * 2.2, p.y, p.z + Math.cos(yaw + 0.6) * 2.2);
      character.facing.rotation.y = Math.atan2(p.x - player.position.x, p.z - player.position.z);
      orbit.yaw = character.facing.rotation.y - Math.PI + 0.45; // lệch chút để thấy cả NPC lẫn nhân vật
      epViec = ep ?? null;
      moiNoi(d);
      epViec = null;
      return true;
    },
  };
  const dialogOf = new Map(DIALOGS.map((d) => [d.npc, d]));
  // nút "Cách chơi" trên biển tên trò chơi Kỳ Văn Uyển → bảng cách chơi, nhân vật đứng yên tới khi đóng (R-GIAO-2)
  // + "Cách chơi" trò Trúc Lâm (R-GIAO-2, V-66 B4)
  const signs = [...gameSigns(spec.gameTables), ...miniGameSigns(spec.miniGames), ...troSigns(spec.troTuVung)];
  const guidePanel = new GuidePanel(() => {
    paused = false;
  });
  const openGuide = (sign: GameSign): void => {
    const g = gameGuide(sign.kind);
    if (!g || paused) return;
    paused = true;
    player.moveTarget = null;
    joystick.end();
    guidePanel.open({ ...g, tip: xungHo(g.tip, gioi) }, dialogOf.get(g.tipBy)?.name ?? g.tipBy);
  };
  const guideButton = signs.length ? new GuideButton(openGuide) : null;
  const troChon = (game: string, cachChoi: boolean) => (): void => (cachChoi ? openGuide({ kind: game, npc: '', x: 0, z: 0, han: '', name: '' }) : tro?.openGame(game));
  const daGap = (): Set<string> => new Set([...learnedWords(), ...(tuVat?.nhat ?? [])]); // từ đã gặp (Sổ tiến độ — R-VONG-4)
  // Học Đường (V-206): Mặc Ông ở lớp — thoại theo khoá học + màn lớp học HTML (lopHoc.ts, thiết kế 2026-11-22.19 — V-231)
  const lopHoc = new LopHoc({
    daGap,
    trial,
    halt: () => {
      player.moveTarget = null;
      joystick.end();
    },
    coins: (amount, label, balance) => {
      walletRoom.gardenCoins(amount, label, balance);
      if (progress) progress = { ...progress, coins: balance };
    },
    learned: (lessons) => {
      learnedLessons = new Set(lessons);
      if (progress) progress = { ...progress, lessons: [...lessons] };
      void tuVat?.load(); // từ của buổi vào Sổ từ (R-VAT-8)
    },
    vaoLop: (v) => buoiGiang?.vao(v), // buổi giảng / bài kiểm tra ngồi án (R-LOP-8/9 — buoiGiang.ts)
    name: () => TEN_MAC_DINH,
    closed: () => {},
  });
  // Sách mẫu trang phục + mặc / cởi ở túi đồ (R-TP-1/2/3, V-240 C — thiết kế 2026-11-22.28) — sachMauGhep.ts
  const sachMau = new SachMauGhep({
    trial,
    gioi, // sách chỉ hiện món hợp giới (R-TP-1)
    halt: () => {
      player.moveTarget = null;
      joystick.end();
    },
    balance: () => progress?.coins ?? 0,
    coins: (amount, label, balance) => {
      walletRoom.gardenCoins(amount, label, balance);
      if (progress) progress = { ...progress, coins: balance };
    },
  });
  sachMau.onOutfitChange((mac) => void phuc.ap({ ...mac })); // mặc / cởi ở túi đồ → nhân vật đổi ngay (R-TP-3, R-TP-6)
  // Học Đường: buổi giảng — thầy đi vào bục, nhân vật ngồi án, chữ trên bảng đen 3D, giảng bằng tiếng (V-243)
  const hallSpec = spec.buildings.find((b) => b.kind === 'hoc-duong');
  const hallRoom = hallSpec ? world.rooms.find((r) => r.zoneId === hallSpec.id) : undefined;
  const thayNpc = npcSet.npcs.find((n): n is MovingNpc => n.id === 'su-phu' && 'character' in n && 'motion' in n);
  const hallFrame = hallSpec && hallRoom?.base !== undefined ? { b: hallSpec, y0: hallRoom.base } : null;
  const hallSpots = hallSpec ? lectureSpots(hallSpec, spec.buildingStyle, spec.camera.lecture.board) : null;
  const thayGiang = hallFrame && hallSpots && thayNpc ? new ThayGiang(thayNpc, hallFrame, hallSpots, { heightAt: (x, z, y) => world.surface.heightAt(x, z, y), colliders }) : null;
  const buoiGiang =
    hallFrame && hallSpots
      ? new BuoiGiang({
          scene,
          frame: hallFrame,
          spots: hallSpots,
          lecture: spec.camera.lecture,
          thay: thayGiang,
          player,
          sit: (s) => sitAt(s),
          stand: () => {
            if (player.isSitting) player.toggleSit();
          },
          lop: lopHoc,
          anh: (w) => tuVat?.anhTu(w) ?? null,
          may: () => document.body.classList.contains('ban-may'),
          fov: spec.camera.fov,
        })
      : null;
  // tuyến nhiệm vụ theo mục tiêu HSK (V-281, R-NHIEM-*): thoại Mặc Ông / NPC có việc, câu đố — nhiemVu.ts
  const nhiemVu = new NhiemVu({
    trial,
    canh: SCENE.id,
    khoa: () => lopHoc.views,
    open: (d) => startTalk(xungHoDialog(d, gioi)),
    say: (npc, text) => say(npc, text, () => {}),
    ten: (npc) => dialogFor(npc)?.name ?? tenNpcMoiCanh(npc) ?? npc,
    dauAn: () => dauAnCua(lopHoc.khoa),
    traXong: (id) => truyen.traXong(id),
  });
  // mạch truyện Hồi 1 (V-363, R-TRUYEN-*): cảnh chờ ở NPC, cảnh tự mở, chọn viện, hỏi / chào — truyen.ts
  const truyen = new Truyen({
    canh: SCENE.id,
    nv: nhiemVu,
    open: (d) => startTalk(xungHoDialog(d, gioi)),
    say: (npc, text) => say(npc, text, () => {}),
    ten: (npc) => dialogFor(npc)?.name ?? tenNpcMoiCanh(npc) ?? npc,
    moThuong: (npc) => {
      const d = dialogFor(npc);
      if (d) startTalk(moiNoiGon(d));
    },
    vaoLop: () => lopHoc.moLopVung(1),
    // thẻ cảnh chuyển 2D (R-TRUYEN-3 — ui/theCanh.ts): đứng yên khi thẻ mở
    theCanh: (the, xong) => {
      joystick.end();
      moTheCanh(the.map((t) => ({ ...t, loi: xungHo(t.loi, gioi) })), xong);
    },
    // thẻ chương kết (TheCanh-chuong) → "Tiếp" → thẻ "Việc đầu tiên" bay vào khung nhiệm vụ (R-TRUYEN-7)
    theChuong: (v) => theChuongKet(chuongKet(v), () => theViecDau(v, () => nvHud.khungDich, () => nvHud.quangKhung())),
    ban: () => talking || paused || loading.active || moDau.dangThoai || theCanhMo() || haiChuongMo(),
    noiTrung: (npc) => {
      talking = npc !== null; // khung thoại tiếng Trung (ui/thoaiTrung.ts): đứng yên như thoại thường
      player.moveTarget = null;
      joystick.end();
      if (npc) nhiemVu.gap(npc);
    },
    xung: (text) => xungHo(text, gioi),
    tenMinh: () => tenMinh, // câu "我叫 [Tên]" (R-NV-7)
    // Lễ Bốn Chuông + viện (R-VIEN-2, thiết kế 2026-12-12.5 — ui/leBonChuong.ts)
    bonChuong: (t) => cumChuong.set(t),
    haiChuong: (o, chon) => {
      joystick.end();
      moHaiChuong(o, chon);
    },
    huyHieu: (v) => datHuyHieuTen(el('nameTag'), v),
    diCanh: (c) => travel(c, 'vong'), // "Ra bến đò" → Học Viện (R-TRUYEN-5, L-?1)
  });
  const cumChuong = new CumChuong(() => truyen.tiepLe());
  // vòng học thầy vùng (V-353): Lão Trúc ở Học Đường đọc Sổ tiến độ, "Vào lớp" HSK 1–2 (V-360) — vongHoc.ts
  const vongHoc = new VongHoc({ khoa: () => lopHoc.khoa, daGap });
  const baseDialog = (npcId: string): Dialog | undefined => vongHoc.dialog(npcId, lopHoc.dialog(npcId, dialogOf.get(npcId)));
  // lời NPC gọi người chơi theo giới (`{goi}` → công tử / tiểu thư — R-NPC-11)
  const dialogFor = (npcId: string): Dialog | undefined => {
    const d = town?.dialog(npcId) ?? baseDialog(npcId);
    return d && xungHoDialog(nhiemVu.wrap(d), gioi);
  };
  const npcSay = (id: string, text: string): void => chat.npcSay(id, xungHo(text, gioi));

  /* ---------- khu giao lưu (R-GIAO-1, R-CO-1..3): bàn cờ — gamePlay.ts ---------- */
  let afterSay: (() => void) | null = null;
  /** Một câu NPC nói qua khung thoại có sẵn; đóng khung → `onClose`. */
  const say = (npcId: string, text: string, onClose: () => void, choice = 'Vâng'): void => {
    const base = dialogFor(npcId);
    const d: Dialog = { npc: npcId, name: base?.name ?? npcId, han: base?.han, start: 'loi', lines: [{ id: 'loi', text: xungHo(text, gioi), choices: [{ text: choice, next: null }] }] };
    runner = new DialogRunner(d);
    talking = true;
    joystick.end();
    afterSay = onClose;
    dialogBox.open(d, runner.start());
  };
  const gamePlay = new GamePlay(world.gameTables, {
    scene,
    colliders,
    player,
    face: (rotY) => {
      character.facing.rotation.y = rotY;
      orbit.yaw = rotY - Math.PI; // đứng dậy: camera sau lưng
    },
    groundAt,
    npcInfo: (id) => dialogFor(id),
    ended: (game, outcome, result) => walletRoom.gameEnded(game, outcome, result), // R-TIEN-3
    xungHo: (t) => xungHo(t, gioi),
    am: troAm(), // nhạc nền bàn cờ + tiếng quân (R-TRO-18)
    thang: () => thaPhao(MAU_PHAO_CHUNG.co),
  });
  // Văn tiền (R-TIEN-1..7): ví HUD, điểm trò chơi (R-DIEM-2), Tạp hoá qua chưởng quỹ — walletRoom.ts
  const walletRoom = new WalletRoom({
    bridge,
    trial,
    cover: () => {
      paused = true;
      covered = true;
      player.moveTarget = null;
    },
    uncover: closeLesson, // sách Tạp hoá đóng (nút đóng / Esc / chạm ngoài sổ)
    setReward: (result, line) => gamePlay.setReward(result, line),
  });
  walletRoom.sync(progress);
  // điểm trò chơi + "Đổi quà" ở chủ trò (R-DIEM-5/6, V-265) — doiQua.ts
  const doiQua = new DoiQua({ trial, say: (npc, text) => say(npc, text, () => {}), doiXong: (q) => { if (q.loai === 'trang-phuc') void sachMau.load(); } });
  dialogBox.trangTri = (c) => doiQua.trangTri(c); // "Đổi quà": hình đơn vị + số đang có (thiết kế 2026-12-02.2)
  // trò từ vựng 2D (V-262, R-TRO-1…9): biển chỗ vào → màn 2D phủ cảnh — tuVungTro.ts
  if (spec.troTuVung.length) {
    tro = new TuVungTro(
      {
        trial,
        cover: () => {
          paused = true;
          covered = true;
          player.moveTarget = null;
        },
        uncover: closeLesson,
      },
      spec.troTuVung,
    );
    if (params.get('tro-seed')) tro.seed(Number(params.get('tro-seed')));
    if (params.get('tro')) void tro.open(spec.troTuVung.find((s) => s.game === params.get('tro')) ?? spec.troTuVung[0], Number(params.get('man')) || undefined); // thử: ?tro=cau-ca&man=1
  }
  // vườn rau Nhà của ta (R-VUON-1…9, HUD thiết kế 2026-11-15.29) — homeGarden.ts
  const garden = world.garden
    ? new HomeGarden({
        garden: world.garden,
        bridge,
        trial,
        speed: gardenSpeed(location.search),
        debug: params.has('debug'),
        coins: (amount, label, balance) => {
          walletRoom.gardenCoins(amount, label, balance);
          if (progress) progress = { ...progress, coins: balance };
        },
        balance: () => trial?.wallet.coins ?? progress?.coins ?? 0,
        onOpen: () => {
          player.moveTarget = null;
          joystick.end();
        },
        player,
        character,
        spec: spec.garden,
        rice: world.rice, // thửa ruộng nhà mình ở Thôn Hạnh Hoa (R-LANG-7/8)
      })
    : null;
  await garden?.load(!isHomeScene(params.get('qua'))); // ra sân từ gian trong: không báo lại luống chín (V-68)
  // nông trại Nhà của ta (R-NONG-1…8, V-114) — nongTrai.ts; dùng chung HUD vườn (chữ nổi, bảng kho; báo: ui/thongBao.ts). V-335: chuồng ở
  // khu nhà `nha-ta` (không ao), ao câu ở làng `lang-que` (vườn rỗng); cảnh có vườn mà không nông trại — vẫn tạo để cửa hàng gia viên bán đồ nông trại
  nong = garden
    ? new NongTrai({
        farm: world.farm,
        farmZone: spec.farm.zone ? [...spec.farm.zone.from, ...spec.farm.zone.to] : null, // khu chuồng trong khu nhà (V-335)
        garden,
        bridge,
        trial,
        speed: gardenSpeed(location.search),
        player,
        overview: (on) => baoQuat.set('kho-nong', on),
        cam: orbit,
        balance: () => trial?.wallet.coins ?? progress?.coins ?? 0,
        coins: (amount, label, balance) => {
          walletRoom.gardenCoins(amount, label, balance);
          if (progress) progress = { ...progress, coins: balance };
        },
      })
    : null;
  await nong?.load();
  if (params.get('cho')) garden?.openCho(params.get('cho')); // thử bảng Chợ quê: ?vung=lang-que&cho=quay-thu-mua (R-LANG-5)
  // học từ vựng từ vật: bong bóng, thẻ từ, Sổ từ (R-VAT-1…8, V-148) — tuVat.ts
  const vat = new TuVatRoom({
    spec,
    groundAt,
    trial,
    bridge,
    decorHere: () => decor?.placedHere ?? [],
    neo: world.vatNeo, // neo bong bóng theo hình thật của vật (L-?1)
    decorBox: (it) => decor?.decorLayer.boxOf(it.item, it.x, it.z, it.rot) ?? null,
    coins: (amount, label, balance) => {
      walletRoom.gardenCoins(amount, label, balance);
      if (progress) progress = { ...progress, coins: balance };
    },
    halt: () => {
      player.moveTarget = null;
      joystick.end();
    },
    // hình minh hoạ = ảnh chụp chính vật, nhìn từ phía camera đang nhìn, không có nhân vật / NPC (V-153)
    npcs: npcSet.npcs, // từ chỉ người đi theo NPC, ẩn khi NPC đang thoại (V-202)
    npcNoi: (id) => chat.speaking(id) || (talking && runner?.dialog.npc === id),
    anh: new AnhVat((v) => chupVat(renderer, scene, v, Math.atan2(camera.position.x - v.x, camera.position.z - v.z), new Set([character.root, ...npcSet.npcs.map((n) => n.root)]))),
  });
  await vat.load();
  tuVat = vat;
  await lopHoc.load(); // khoá học đã lưu — thoại Mặc Ông, chứng chỉ (R-LOP-6)
  vongHoc.preview(params, lopHoc); // ?lop-vung=… — bản thử màn lớp thầy vùng (chụp so thiết kế, không lưu)
  void nhiemVu.init().then(() => truyen.vaoCanh()); // tuyến nhiệm vụ: bản lưu + đã đến cảnh này + tiến độ (R-NHIEM-3/10); cảnh truyện tự mở (R-TRUYEN-5)
  await sachMau.load(); // đồ đã có / đang mặc (R-TP-6)
  // ?lop=6[&buoc=giang|tam-dung|hoi|sai|het] · ?lop=thi — thử buổi giảng ngồi sẵn (chụp so thiết kế BuoiGiang-*); chỉ gỡ lỗi
  const lopThu = params.get('lop');
  if (buoiGiang && lopThu) {
    const n = Math.min(25, Math.max(1, Number(lopThu) || 1));
    setTimeout(() => buoiGiang.thu(lopThu === 'thi' ? { k: 'thi', cap: 1, vuot: true } : { k: 'buoi', lesson: BAI_HOC[n - 1], index: n, total: 25 }, params.get('buoc')), 300);
  }
  // Tiểu Líu Lo + Lão Canh (R-NPC-6/7/8, R-AM-1) — townNpcs.ts; chỉ khi cảnh có hai NPC này (có model)
  town = new TownNpcs(npcSet.npcs, {
    bridge,
    trial,
    progress: () => progress,
    groundAt,
    say: (id, text) => say(id, text, () => {}),
    chatSay: npcSay,
    spent: (amount, label, balance) => walletRoom.spent(amount, label, balance),
    almsSaved: (coins, alms) => {
      if (progress) progress = { ...progress, coins, alms };
    },
  });
  // tiểu nhị mang trà tới chỗ ngồi trà lâu (R-TRA-1) — tieuNhi.ts; thiếu model tiểu nhị / trà lâu → không có
  tieuNhi = TieuNhi.create(npcSet.npcs, world.rooms.flatMap((r) => (r.service ? [r.service] : [])), {
    heightAt: (x, z, y) => world.surface.heightAt(x, z, y),
    colliders,
    chatSay: npcSay,
  });
  // trò nhỏ (V-66 B4): Đàn cầm ở Hậu Sơn (V-360; Hái măng tạm cất) — miniGames.ts; chỉ khi đặc tả có `miniGames`
  if (spec.miniGames.length) {
    mini = new MiniGames({
      spec,
      world,
      scene,
      npcs: npcSet.npcs,
      colliders,
      player,
      character,
      groundAt,
      bridge,
      trial,
      progress: () => progress,
      say: (id, text, then) => say(id, text, then ?? (() => {})),
      chatSay: npcSay,
      openGuide: (kind) => openGuide({ kind, npc: '', x: 0, z: 0, han: '', name: '' }),
      sit: sitMini,
      earn: (game, outcome, song) => walletRoom.miniEarn(game, outcome, song),
    });
  }
  // nhạc công + tiếng đàn trên bục đàn (R-NPC-9, R-AM-2): chỉ khi cảnh có `buc-dan` và có model `cam-nu`
  void DanTranh.create(scene, spec, groundAt).then((d) => (danTranh = d));
  biaNgam = BiaNgam.create(spec, groundAt);
  // bản đồ vùng (R-BANDO-1…5, thiết kế 2026-11-14.20): bản đồ nhỏ góc trên trái + bản đồ lớn — areaMapRoom.ts
  const areaMap = new AreaMapRoom({
    spec,
    seats: world.seats,
    groundAt,
    opened: () => {
      player.moveTarget = null;
      joystick.end();
    },
  });
  // giao diện nhiệm vụ (V-281 đợt 3, R-NHIEM-8/9/11): khung góc màn, sổ (L), dấu NPC, bản đồ, thông báo, danh hiệu dưới tên — nhiemVuHud.ts
  const nvHud = new NhiemVuHud({
    nv: nhiemVu,
    spec,
    canh: SCENE.id,
    npcs: npcSet.npcs,
    areaMap,
    groundAt,
    muiTen: new MuiTenDat(scene, (x, z, y) => world.surface.heightAt(x, z, y)),
    tenNpc: (n) => dialogFor(n)?.name ?? tenNpcMoiCanh(n) ?? n,
    dinhBong: (n) => chat.dinhBong(n),
    soDoi: () => {
      player.moveTarget = null;
      joystick.end();
    },
    // đổi tên ở Sổ (R-NV-8): lưu (Flutter / ví thử) → nhãn tên + câu "我叫" đổi ngay
    luuTen: async (t) => {
      const r = await luuTen(t, trial);
      if (r.ok) nameTag.setText((tenMinh = r.name));
      return r;
    },
  });
  // HUD trò chơi (thiết kế 2026-11-13.27): "Rời bàn", tỉ số, lượt, câu hỏi Đấu chữ, thẻ kết quả
  // mở đầu người chơi mới (R-LANG-3, thiết kế 2026-12-06.6): tỉnh dậy, "Ra sân thôi", lời Trưởng làng, thẻ "Việc đầu tiên" — moDau.ts
  const moDau = new MoDau({
    canh: SCENE.id,
    dangMoDau: moDauVao.dangMoDau,
    quaCong: params.has('qua'),
    gioi,
    trial,
    loading,
    gap: (n) => nhiemVu.gap(n),
    imTin: (ms) => nvHud.imTin(ms),
    ban: (on) => {
      talking = on;
      player.moveTarget = null;
      joystick.end();
    },
    khungDich: () => nvHud.khungDich,
    quangKhung: () => nvHud.quangKhung(),
  });
  const gameHud = new GameHud({
    leave: () => gamePlay.stand(),
    newRound: () => gamePlay.newRound(),
  });
  void gamePlay.placeNpcs().then((p) => {
    if (p.length) console.warn(p.join('\n'));
  });
  const talkAnchor = new THREE.Vector3();

  /* ---------- truyền tống (R-HANH-2): ở trong vòng 1,2 s → bản đồ mở → chạm nơi → màn tải → trang tải lại ---------- */
  const tp = spec.teleport;
  const ring = tp.enabled ? new RingCharge({ x: tp.center[0], z: tp.center[1] }, ringTrigger(tp), CHARGE_SECONDS, { x: sx, z: sz }) : null;
  const scroll = createMapScroll(scene, camera, JOURNEY_MAP);
  let states: Record<string, PlaceState> = {};
  const closeMap = (): boolean => {
    if (!mapOpen) return false;
    mapOpen = false;
    scroll.close();
    mapHud.show(false);
    journeyHover.clear();
    ring?.rearm(); // đứng yên trong vòng không mở lại — phải ra rồi vào
    return true;
  };
  const mapHud = new MapHud(closeMap);
  // trỏ chuột vào nơi: quầng vàng + thẻ thông tin (R-BANDO-7) — banDoHover.ts
  const journeyHover = new JourneyHover({ canvas, scroll, places: JOURNEY_MAP.places, active: () => mapOpen && !travelling, states: () => states });
  // nút quay lại: đóng bảng cách chơi / khung thoại trước, rồi bản đồ (docs/bridge.md `back`)
  mapBack = (): boolean => {
    // đang cưỡi hạc: nút quay lại = bỏ qua (R-HANH-5)
    if (flight && !flight.clock.done) {
      flight.clock.skip();
      return true;
    }
    if (ride?.owns) {
      ride.skip();
      return true;
    }
    if (thanh?.back()) return true; // đang chờ chọn biểu cảm (tạm — R-BIEU-1)
    if (nvHud.back()) return true; // sổ nhiệm vụ (R-NHIEM-11)
    if (areaMap.back()) return true; // bản đồ lớn (R-BANDO-5)
    if (chat.close()) return true; // nút quay lại / Esc: đóng ô nhập trò chuyện trước
    if (guidePanel.close()) return true;
    if (dialogBox.isOpen) {
      dialogBox.close();
      return true;
    }
    return closeMap();
  };
  /** `from`: cuộn bay lên từ đâu — vòng trận (mặc định) hay chỗ nhân vật (nút Bản đồ trên thanh — R-HANH-6) */
  const openMap = (from: 'vong' | 'thanh' = 'vong'): void => {
    mapOpen = true;
    mapFrom = from;
    player.moveTarget = null;
    joystick.end();
    ring?.rearm(); // mở bằng thanh khi đang nạp vòng → huỷ nạp; đóng bản đồ phải ra khỏi vòng rồi vào (R-THANH-2)
    // khu nhà (sân, gian trong, nông trại) không có nơi riêng: bản đồ coi như đang ở Thôn Hạnh Hoa (V-335, R-LANG-1)
    states = placeStates(JOURNEY_MAP.places, isHomeScene(SCENE.id) ? HOME_VILLAGE : SCENE.id, HOME_SCENE, REGION_SCENES);
    scroll.open(from === 'vong' ? (world.teleport?.center ?? player.position) : player.position, states);
    mapHud.show(true);
  };
  let mapFrom: TravelHow = 'vong';
  let travelling = false;
  /** `cong`: qua cổng đi bộ → nơi đến đứng ở cổng về (`qua`, R-HANH-4); `vong` / `thanh`: bản đồ, nút Về nhà (R-HANH-2/6/7) */
  const travel = (to: string, how: TravelHow = 'vong'): void => {
    if (travelling) return;
    travelling = true;
    nong?.leaving(); // đang dắt con vật → nơi đến báo "{Tên} về chuồng rồi" (R-NONG-20)
    player.moveTarget = null;
    // giữ tham số thử trên trình duyệt
    const next = travelParams(to, SCENE.id, how, HOME_SCENE, params, ['debug', 'nhan-vat', 'muc', 'look', 'gio', 'toc', 'hac', 'vuon']);
    // replace: không chất lịch sử trang mỗi lần đi về
    const go = (): void => location.replace(`${location.pathname}?${next.toString()}`);
    // bản đồ / nút Về nhà + hoạt cảnh bật (giảm chuyển động, trong nhà → không) → cưỡi hạc: cất cánh ở đây, bay + hạ ở trang
    // mới (R-HANH-5)
    const indoor = !!roomAt(player.position.x, player.position.z);
    if (craneDeparts(params, how, indoor)) {
      closeMap();
      loading.hold(true); // đứng yên, HUD ẩn như màn tải
      const hud = craneHud(spec, params, loadScene(to).spec.site.name);
      craneParams(next, hud);
      const p = player.position;
      ride = new CraneRide('cat', { scene, character, spec, at: [p.x, p.z], heading: character.facing.rotation.y, groundAt, camera: cameraPose(camera), hud, onEnd: go });
      return;
    }
    loading.show(loadScene(to).spec.site); // loading.active → nhân vật đứng yên
    void nextPaint().then(go);
  };
  // thanh công cụ (R-THANH-1/2, R-HANH-6/7, R-BIEU-1…3, R-TUI-1) — thanhCongCu.ts (HUD thiết kế 2026-11-15.35)
  thanh = new ThanhCongCu({
    context: () => ({
      loading: loading.active || travelling,
      crane: !!ride?.owns,
      covered: covered || paused || lopHoc.isOpen || sachMau.isOpen || doiQua.isOpen,
      travelMap: mapOpen,
      areaMap: areaMap.open,
      talking,
      gameTable: gamePlay.active || !!mini?.active,
      decorating: !!decor?.active,
      garden: !!garden?.active,
      chatTyping: chat.typing,
      chatDocked: troChuyenTrenThanh(), // máy tính màn ngang: Trò chuyện trên thanh, gõ không ẩn thanh (R-THANH-1)
      sitting: player.isSitting,
      air: player.state.air,
      atHome: isHomeVillage(SCENE.id), // làng + sân + gian trong + khu chuồng (R-HANH-7 — V-335)
      soTuMoi: tuVat?.moi ?? null, // chấm son Sổ từ: từ mới nhặt chưa xem (V-153)
      soTuOpen: !!tuVat?.soTuOpen,
    }),
    standUp: () => player.isSitting && player.toggleSit(),
    halt: () => {
      player.moveTarget = null;
      joystick.end();
      player.stopEmote();
    },
    openMap: () => openMap('thanh'),
    goHome: () => travel(truyen.noiVeNha() ?? HOME_TRIP, 'thanh'), // về Thôn Hạnh Hoa, trước cổng ngõ; bước Đêm đầu → Nhà của ta (R-HANH-7 — V-335, L-?1)
    // ô cuối thanh = Sổ từ (V-153)
    openSoTu: () => tuVat?.openSoTu(),
    soTuOpen: () => !!tuVat?.soTuOpen,
    closeSoTu: () => tuVat?.closeSoTu(),
    openCert: (cap) => lopHoc.xemChungChi(cap), // chứng chỉ trong túi → giấy chứng nhận (R-LOP-5)
    emote: (e) => (e.asBow ? player.bow() : void player.emote(e.id, e.seconds, e.sits)),
    bubble: (e) => chat.emote(e.id),
    // túi đồ ở mọi cảnh: số đã lưu (getGarden — docs/bridge.md; chế độ thử: ví thử R-TIEN-7); đồ trang trí không ở túi (V-164)
    bagSource: async () => {
      const w = trial?.wallet;
      const [garden, mang, farm] = w ? [w.garden, w.mang, w.nong] : await Promise.all([getGarden(), getMang(), getNong()]);
      // + măng (getMang — R-TUI-1) + nông trại (getNong — R-NONG-8; từ HSK chỉ khi đã học)
      return { garden, coins: w?.coins ?? progress?.coins ?? null, forest: mang?.bag, farm: farm?.kho, learned: learnedWords(), soTu: tuVat?.ribbon ?? null, certs: chungChiDaCo(lopHoc.khoa), tienDo: theTienDo(lopHoc.khoa, daGap()), outfit: outfitForGender(sachMau.outfit, gioi), outfitSets: setsForGender(gioi) }; // món chưa có bản của giới ẩn (R-TP-1)
    },
    toggleChat: () => void (chat.typing ? chat.close() : chat.open()), // hình Trò chuyện = phím Enter (R-CHAT-3)
    portrait: () => createPlayerCharacter(params.get('nhan-vat'), gioi).then((c) => phuc.macCho(c)), // thẻ nhân vật 3D trong túi (R-TUI-1, 2026-11-18.13), mặc đúng đồ (R-TP-6), đúng giới (R-NV-4)
    outfitAct: async (a) => {
      const r = await sachMau.thaoTac(a); // Mặc / Cởi ở tab Trang phục (R-TP-3)
      return r?.ok ? r.outfit : null;
    },
  });
  // `?debug`: kịch bản thử / chụp ảnh gọi thẳng truyền tống (`__hocXaTravel('bong-lai')`), thanh (`__hocXaThanh.press('veNha')`)
  if (params.has('debug')) Object.assign(window, { __hocXaTravel: travel, __hocXaThanh: thanh, __hocXaTuVat: tuVat, __hocXaLop: lopHoc, __hocXaGiang: buoiGiang, __hocXaSach: sachMau, __hocXaPhuc: phuc });
  if (params.has('debug')) sachMau.moThu(params); // ?sach=<trang>&mua=<mã> — chụp so thiết kế 2026-11-22.28
  onMapTap = (x, y) => {
    mapHud.hideCard(); // chạm chỗ khác → ẩn thẻ "sắp mở"
    journeyHover.clear();
    const hit = scroll.pick(x, y);
    const place = hit ? placeAt(JOURNEY_MAP.places, hit.px, hit.py) : null;
    if (!place || travelling) return;
    const st = states[place.id];
    const to = placeScene(place.id, HOME_SCENE);
    if (st === 'mo') travel(to, mapFrom);
    else if (st === 'sapMo') {
      scroll.flash(place.id);
      mapHud.soon({ name: place.ten });
    }
    // nơi đang ở ('oDay') → không có gì
  };

  // cổng đi bộ (R-HANH-4 — chỉ cổng không nhãn / `via: "di"`): bước từ ngoài vào vùng → sang ngay
  const portals = spec.portals.filter((p) => portalVia(p) === 'di').map((p) => ({ to: p.scene, trigger: new PortalTrigger(p.area, { x: sx, z: sz }) }));
  // cổng bấm nút (mọi cổng có nhãn — V-71, V-81): đứng trong vùng → nút nổi "Đi Trúc Lâm" / "Về nhà"…, bấm (hoặc phím E) mới sang
  const exitButton = new ExitButton<{ x: number; y: number; z: number; label: string; above?: number; to: string }>((d) => travel(d.to, 'cong'));
  const exitSpots = spec.portals.map((p) => {
    const [x, z] = [(p.area.from[0] + p.area.to[0]) / 2, (p.area.from[1] + p.area.to[1]) / 2];
    // nút bám ngay trên đầu nhân vật (V-165, `exitButton.follow(camera, pos)`); chỗ cổng chỉ là dự phòng
    return { x, y: groundAt(x, z), z, label: portalButtonText(p), to: p.scene };
  });
  let talkE: Dialog | null = null; // hội thoại của nút "Nói chuyện" đang hiện (phím E)
  const talkPhim = ganPhim(el('talkBtn'), 'hanhDong'); // ô "E" trên nút Nói chuyện (R-NPC-2, R-DIEU-10)
  const phimCua = (id: string): HTMLElement[] => [...el(id).querySelectorAll<HTMLElement>('.phim-o')];
  phimE = new PhimE(
    {
      noiChuyen: () => [talkPhim],
      tro: () => tro?.phimE ?? [],
      ngoi: () => phimCua('seatBtn'),
      choCa: () => (choCa.active ? [choCa.phim] : []),
      ngheBia: () => (biaNgam?.nutE ? [biaNgam.nutE.phim] : []),
      cachChoi: () => (guideButton ? [guideButton.phim] : []),
      cua: () => phimCua('exitBtn'),
    },
    {
      noiChuyen: () => !!talkE && (startTalk(talkE), true),
      tro: () => !!tro?.vaoNut(),
      ngoi: () => {
        const s = seatButton.current;
        if (s) sitAt(s); // R-NGOI-1
        return !!s;
      },
      choCa: () => choCa.bam(), // R-AO-1
      ngheBia: () => !!biaNgam?.ngheLai(), // nghe lại bia (R-AM-8)
      cachChoi: () => {
        const s = guideButton?.current;
        if (s) openGuide(s);
        return !!s;
      },
      cua: () => {
        const d = exitButton.current;
        if (d) travel(d.to, 'cong'); // V-71
        return !!d;
      },
    },
  );
  houseDoor = HouseDoor.find(spec.portals, world.closedHouses, {
    player,
    enter: (to) => travel(to, 'cong'),
    busy: () => paused || covered || loading.active || mapOpen || talking || travelling || player.isSitting || !!decor?.active || !!garden?.active,
  });

  /* ---------- vòng lặp ---------- */
  const nameTag = new NameTag();
  nameTag.setText(tenMinh); // tên đã đặt (R-NV-7); chưa có (`?gioi=` ép / Flutter lỗi) → nhãn trống, ẩn
  const input: MoveInput = { x: 0, y: 0 };
  // tường / nhà chắn tầm nhìn → camera kéo lại gần (R-DIEU-4)
  const sight = colliders.sightBlock.bind(colliders);
  ngoiMat.sight = sight; // ngồi: sau lưng có tường / mái → camera kéo gần + nâng cao (R-DIEU-7, V-192)
  const cayMo = new CayMo(scene, spec.camera.occlusion); // cây chắn camera thường → mờ (R-DIEU-4, V-203)
  const headAt = new THREE.Vector3();
  if (params.has('debug')) Object.assign(window, { __hocXaOrbit: orbit });
  // tới qua cổng: nhìn theo hướng của chỗ đứng (R-HANH-4); về trấn bằng vòng trận giữ hướng mặc định (R-HANH-2)
  if (viaGate) orbit.yaw = viaGate.rotY - Math.PI;
  character.facing.rotation.y = orbit.yaw + Math.PI; // vào game: nhân vật quay lưng về camera, nhìn về phía trước
  orbit.viewAspect = camera.aspect; // khung phòng (gian trong — V-71) tính theo màn thật
  orbit.update(tpCam, player.position, 0, true, groundAt, undefined, sight);
  ngoiMat.update(0, camera, tpCam);

  function tick(): void {
    if (!running) return; // vòng lặp tự tắt; setRunning gọi lại khi hiện
    // R-HIEU-2: chưa tới nhịp (60 fps trên màn 120 Hz, hoặc chế độ 30 fps) → bỏ nhịp này; dt khung sau gộp cả nhịp bỏ
    if (!frameCap.shouldRender(performance.now())) {
      requestAnimationFrame(tick);
      return;
    }
    // kẹp dt: tab bị treo vài giây rồi chạy lại thì nhân vật không "dịch chuyển tức thời"
    const rawDt = clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    input.x = joystick.x;
    input.y = joystick.y;
    keyboard.apply(input);

    // màn tải còn hiện (kể cả lúc mờ ra) → không điều khiển (R-MAN-2); chạm đã bị lớp màn tải chặn
    const fromX = player.position.x;
    const fromZ = player.position.z;
    // hướng đi khoá khi giữ joystick cùng hướng → camera tự xoay không làm nhân vật đi vòng (R-DIEU-3)
    // cưỡi hạc: hoạt cảnh giữ nhân vật + camera (không đi, camera không bám)
    const riding = !!ride?.owns;
    if (buoiGiang?.locked) input.x = input.y = 0; // tự đi vào lớp: bỏ joystick / phím (R-LOP-9)
    if (!riding) player.update(dt, input, orbit.steerYaw(input.x, input.y), !!buoiGiang?.frozen || paused || loading.active || mapOpen || areaMap.open || talking || chat.typing || !!decor?.active || !!garden?.active || !!thanh?.busy || !!tuVat?.frozen || lopHoc.frozen || sachMau.frozen || doiQua.isOpen || nvHud.frozen);
    const pos = player.position;
    // camera bám êm: dây kéo + tự về sau lưng chậm (R-DIEU-3)
    if (!riding) orbit.follow(dt, pos.x - fromX, pos.z - fromZ, character.facing.rotation.y, player.state.mps > 0);
    town?.update({ dt, player: pos, camera, talkingTo: talking ? (runner?.dialog.npc ?? null) : null, covered: paused || covered || loading.active }); // NPC đi (R-NPC-7)
    tieuNhi?.update(dt, [pos.x, pos.z]); // R-TRA-1
    thayGiang?.update(dt); // Mặc Ông hiên ↔ bục, viết / chỉ bảng (R-LOP-8/9)
    buoiGiang?.update(dt);
    const talkTo = talking ? (runner?.dialog.npc ?? null) : null;
    if (talkTo) {
      const n = npcSet.npcs.find((x) => x.id === talkTo);
      dialogBox.follow(n ? talkAnchor.copy(n.root.position).setY(n.root.position.y + 2.3 * n.root.scale.y) : undefined, camera); // bong bóng trên đầu NPC (R-NPC-2)
    }
    const talkLine = runner?.current?.id ?? null;
    for (const npc of showNearNpcs(npcSet.npcs, pos.x, pos.z)) {
      npc.watch?.(pos.x, pos.z, npc.id === talkTo ? talkLine : null, pos.y); // nhìn người chơi, gật khi sang câu (R-NPC-10)
      npc.update(dt); // xa từ 35 m → ẩn (R-NPC-1)
    }
    danTranh?.update({ dt, player: pos, camera, covered: paused || covered || loading.active || travelling }); // R-AM-2
    biaNgam?.update({ player: pos, camera, covered: paused || covered || loading.active || travelling }); // R-AM-8
    mini?.update({ dt, player: pos, camera, covered: paused || covered || loading.active || travelling, busy: paused || mapOpen || talking || loading.active || !!thanh?.busy }); // V-66 B4
    gamePlay.update(dt, pos); // NPC bàn: nhìn người chơi, ẩn từ 35 m (R-NPC-15, R-NPC-1)
    gameHud.render(talking ? null : gamePlay.view());
    if (ring && !travelling && !loading.active && !mapOpen && !thanh?.busy) {
      if (ring.update(pos, dt)) openMap();
      world.teleport?.setCharge(ring.charge);
    }
    const walking = !(paused || covered || loading.active || mapOpen || talking || travelling || !!decor?.active || !!garden?.active);
    for (const p of portals) if (p.trigger.update(pos, walking) && !travelling) travel(p.to, 'cong');
    scroll.update(dt);
    if (mapOpen) mapHud.placeClose(scroll.closeAnchor());
    thanh?.update(dt); // việc chờ đứng dậy / chạm đất (R-THANH-2)
    world.update(dt, pos, camera.position);
    followSwing(); // ngồi xích đu: theo ván (R-NHA-8)
    world.datGioNhatQuy(gioKhacNhatQuy(Date.now()), chiSoCanhGio(Math.floor(giayTrongNgayVN(Date.now()) / 3600))); // R-HUD-6
    baoQuat.update(dt); // giữ cây ẩn + đo phần màn bị dải kho che (V-191)
    const room = roomAt(pos.x, pos.z);
    ngayDem.update(dt, !!room);
    world.farm?.setHour(ngayDem.hour); // vật nuôi ngày ra bãi, đêm về chuồng (R-NONG-18)
    orbit.viewAspect = camera.aspect;
    if (!riding) orbit.update(tpCam, pos, dt, false, groundAt, room?.floor, sight);
    cayMo.update(dt, headAt.set(pos.x, pos.y + 1.2, pos.z), tpCam.position, !riding && !baoQuat.active && !player.isSitting && !orbit.framed);
    // ngồi: trượt 0,4 s ra góc toàn cảnh / sau lưng ngắm bàn chơi (R-DIEU-7, R-GIAO-1 — V-181); đứng: camera ngôi 3 như cũ
    ngoiMat.update(dt, camera, tpCam);
    buoiGiang?.camera(camera); // ngồi án nghe giảng: camera cố định nhìn bảng (R-LOP-9, ngoại lệ R-DIEU-4)
    ride?.update(dt, camera); // hạc, nhân vật trên lưng, camera hoạt cảnh (R-HANH-5)
    if (ride?.finished) ride = null;
    if (!covered) renderer.render(scene, camera);
    nameTag.update(pos, camera, NAME_TAG_HEIGHT);
    const busy = paused || covered || loading.active || mapOpen || talking;
    meditate();
    // ẩn khi bản đồ / màn tải / bài học phủ cảnh (L-11: nhãn HTML luôn đè lên cuộn bản đồ 3D)
    nameTag.setVisible(!mapOpen && !loading.active && !covered && !baoQuat.active);
    // màn Flutter đè cảnh (thẻ học, màn bài…) → ẩn cần điều khiển
    // cưỡi hạc cũng ẩn cần điều khiển (R-HANH-5)
    const hideHud = covered || riding;
    if (document.body.classList.contains('covered') !== hideHud) document.body.classList.toggle('covered', hideHud);
    chat.update({ camera, player: pos, nameTagHeight: NAME_TAG_HEIGHT, npcs: npcSet.npcs, busy: busy || gamePlay.active, hideMe: baoQuat.active, docked: troChuyenTrenThanh() && !!thanh?.view?.visible });
    // nút "Nói chuyện": NPC gần nhất trong 2,5 m, không đang học / ngồi / bản đồ / thoại / màn tải (R-NPC-2)
    const npcNear = paused || mapOpen || talking || loading.active || player.isSitting ? null : npcInTalkRange(npcSet.npcs.filter((n) => !(tieuNhi?.canTalk === false && n === tieuNhi.npc) && !(thayGiang?.ban && n === thayGiang.npc)), pos, (n) => nvHud.coDau(n.id)); // tiểu nhị đi / rót: không nút (R-NPC-3)
    const seatFree = !(paused || covered || loading.active || mapOpen || talking || player.isSitting || player.state.air);
    const near = npcNear;
    talkE = near ? (dialogFor(near.id) ?? null) : null;
    talk.set(talkE);
    if (near) talk.follow(talkAnchor.copy(near.root.position).setY(near.root.position.y + 2.3), camera);
    // nút nổi "Ngồi": chỗ ngồi gần nhất trong tầm, cùng tầng; không khi đang ngồi / bay / bận (R-NGOI-1)
    const spot = seatFree ? (seatInRange(seatSpots(), pos.x, pos.z, pos.y) ?? null) : null;
    seatButton.set(spot);
    seatButton.follow(camera);
    seatButton.avoid(el('talk')); // không đè nút "Nói chuyện"
    const door = seatFree && !travelling && !decor?.active && !garden?.active ? buttonPortalAt(spec.portals, pos.x, pos.z, spec.portalRing) : undefined;
    exitButton.set(door ? exitSpots[spec.portals.indexOf(door)] : null);
    exitButton.follow(camera, pos);
    exitButton.avoid(el('nameTag')); // không đè nhãn tên (V-165)
    tro?.update({ x: pos.x, z: pos.z, busy: !seatFree || travelling || !!thanh?.busy });
    if (guideButton) {
      const sign = seatFree ? signInRange(signs, pos.x, pos.z, pos.y) : null;
      guideButton.set(sign, sign ? (sign.y ?? groundAt(sign.x, sign.z)) : 0);
      guideButton.follow(camera);
    }
    // phím E: một nút nổi trong các nút đang hiện — gần nhất, NPC có "!" / "?" trước (R-DIEU-10)
    const xa = (x: number, z: number): number => Math.hypot(x - pos.x, z - pos.z);
    const ngoiE = seatButton.current;
    const cuaE = exitButton.current;
    const bienE = guideButton?.current;
    choCa.update(dt, camera, seatFree && !travelling); // nút "Cho cá ăn" + đàn cá (R-AO-1)
    const caE = choCa.current;
    const biaE = biaNgam?.nutE;
    const troE = tro?.khoangNut(pos.x, pos.z) ?? null;
    phimE?.chon([
      near && talkE ? { id: 'noiChuyen', khoang: xa(near.root.position.x, near.root.position.z), dau: nvHud.coDau(near.id) } : null,
      troE !== null ? { id: 'tro', khoang: troE } : null,
      ngoiE ? { id: 'ngoi', khoang: xa(ngoiE.x, ngoiE.z) } : null,
      caE ? { id: 'choCa', khoang: xa(caE.x, caE.z) } : null,
      biaE ? { id: 'ngheBia', khoang: xa(biaE.x, biaE.z) } : null,
      bienE ? { id: 'cachChoi', khoang: xa(bienE.x, bienE.z) } : null,
      cuaE ? { id: 'cua', khoang: xa(cuaE.x, cuaE.z) } : null,
    ]);
    // bong bóng học từ ẩn khi có lớp phủ / bảng / thoại / ngồi (R-VAT-2)
    const vatBusy = busy || travelling || riding || areaMap.open || chat.typing || player.isSitting || gamePlay.active || !!mini?.active || !!decor?.active || !!garden?.active || !!thanh?.busy || walletRoom.shopOpen || !!nong?.panelOpen;
    tuVat?.update({ dt, camera, player: pos, busy: vatBusy });
    walletRoom.update({ busy: busy || gamePlay.active || !!mini?.active }); // ngồi tiệc / đàn: ví ẩn (R-TIEN-1)
    areaMap.update(dt, {
      x: pos.x,
      y: pos.y,
      z: pos.z,
      facing: character.facing.rotation.y,
      view: orbit.yaw + Math.PI,
      busy: {
        loading: loading.active || travelling,
        travelMap: mapOpen,
        covered: paused || covered || sachMau.isOpen || doiQua.isOpen, // sách mẫu / bảng Đổi quà mở: bản đồ nhỏ ẩn
        talking,
        gameTable: gamePlay.active || !!mini?.active,
        chatTyping: chat.typing,
        decorating: !!decor?.active,
      }, // đang ngồi: bản đồ nhỏ vẫn hiện (R-BANDO-1, V-293)
    });
    nvHud.frame({ camera, player: pos, busy: paused || covered || loading.active || travelling }); // khung nhiệm vụ + dấu NPC + đích (R-NHIEM-9/11)
    moDau.update(pos, npcSet.npcs, paused || covered || loading.active || travelling || mapOpen || talking || player.isSitting); // Trưởng làng tự mở lời (R-LANG-3)
    seatGlow.set(spot);
    decor?.update(dt, camera, seatFree); // nút "Trang trí" ẩn khi bản đồ / thoại / ngồi / màn Flutter
    garden?.update(dt, pos);
    // HUD vườn: vòng công cụ / nhãn / dấu luống / chữ nổi (2026-11-16.4); ẩn khi trang trí, bản đồ, thoại, ngồi, màn Flutter, màn tải (2026-11-15.29)
    const hudBusy = {
      decorating: !!decor?.active,
      map: mapOpen || areaMap.open,
      talking: talking || gamePlay.active || chat.typing,
      sitting: player.isSitting,
      covered: paused || covered || !!ride?.owns || sachMau.isOpen,
      loading: loading.active || travelling,
    };
    garden?.frame(camera, hudBusy, dt);
    nong?.update(dt, pos, camera, !gardenHudShown(hudBusy) || !!garden?.active); // nút nổi nông trại ẩn như HUD vườn (R-NONG-1)
    seatGlow.update(dt);
    tiengCanh.update({
      dt,
      gio: ngayDem.hour,
      player: pos,
      camera,
      im: paused || covered || loading.active || travelling || lopHoc.isOpen || sachMau.isOpen || doiQua.isOpen || !!tro?.active || gamePlay.active || !!mini?.active,
      trongNha: !!room,
    }); // nền vùng + con vật (R-AM-9/10)
    actions.update({
      hidden: paused || covered || loading.active || mapOpen || areaMap.open || talking,
      air: player.state.air,
      sitting: player.isSitting,
      bowing: player.isBowing,
    });
    fps.tick(rawDt, renderer.info.render.calls, renderer.info.render.triangles);
    // độ nét động (R-HIEU-1): chậm kéo dài → vẽ thưa đi một bậc; mượt lại → nét lên. HUD là HTML nên vẫn nét.
    if (frameCap.fps === 60 && governor.update(rawDt * 1000)) {
      renderer.setPixelRatio(governor.ratio);
      showInfo();
    }
    if (frameCap.observe(rawDt * 1000, governor)) showInfo(); // 60 ↔ 30 fps (R-HIEU-2)
    if (!firstFrame) {
      firstFrame = true;
      loading.done();
    }
    requestAnimationFrame(tick);
  }
  let firstFrame = false;
  // biên dịch sẵn shader mọi vật liệu trong cảnh lúc màn tải còn che (như game) → lần đầu vào nhà / thấy vật mới không
  // khựng vì GPU dịch shader giữa chừng. Máy hỗ trợ KHR_parallel_shader_compile thì dịch song song, không treo trang.
  loading.progress(90);
  lap('lap-rap');
  flight?.progress(0.9);
  // model nhà (`buildings[].model`, V-88 Q4): nhà là thứ thấy đầu tiên khi về → màn tải chờ tối đa 2 s; quá hạn thì nhà hiện khi nạp xong
  await waitHouses(world.ready);
  lap('model-nha');
  await renderer.compileAsync(scene, camera).catch(() => undefined);
  lap('shader');
  if (params.has('debug')) {
    const ms = (a: number, b: number): number => Math.round(laps[b][1] - laps[a][1]);
    console.info(`dựng cảnh (ms): ${laps.slice(1).map((l, i) => `${l[0]} ${ms(i, i + 1)}`).join(' · ')} · tổng ${ms(0, laps.length - 1)}`);
    console.info(`bước dựng (ms): ${[...steps].map(([n, v]) => `${n} ${Math.round(v)}`).join(' · ')}`);
    Object.assign(window, { __bootTimes: { laps: laps.map(([n, t]) => [n, Math.round(t - laps[0][1])]), steps: Object.fromEntries([...steps].map(([n, v]) => [n, Math.round(v)])) } });
  }
  if (flight) {
    // hết bay (đủ 1,5 s, hoặc đã chạm bỏ qua) → mây phủ → cảnh thật: hạ cánh, hoặc (bỏ qua) đứng ngay ở chỗ xuất hiện
    const lands = await flight.finish();
    const home = cameraPose(camera);
    const onEnd = (): void => {
      loading.hold(false);
      player.snapToGround();
      clearCraneParam();
    };
    loading.hold(true);
    if (lands) ride = new CraneRide('ha', { scene, character, spec, at: [sx, sz], heading: character.facing.rotation.y, groundAt, camera: home, hud: flight.hud, onEnd });
    else {
      flight.hud.capture(null);
      uncoverVeil(flight.hud);
      onEnd();
    }
  }
  requestAnimationFrame(tick);
  // sổ HSK 3.0 cấp 3+ (mỗi cấp một chunk) nạp nền sau khi cảnh chạy — Sổ từ có đủ cấp, không chậm màn tải (V-261)
  setTimeout(() => void napMoiCap().catch(() => undefined), 3000);
}

void boot();
