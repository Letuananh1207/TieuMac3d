import { addBridges } from './bridges';
import { addChannels, type ChannelSet } from './channels';
import { addGalleries } from './vat_giang_nam';
import { addMirages } from './vat_bong_lai';
import { addRamparts } from './thanh_luy';
import { addPlateauRails } from './cung_dien';
import { addAlcoves } from './hocNui';
import { addFauna } from './fauna';
import { addOutdoorSeats, addTerraces, onTerraces } from './daiDa';
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import { LayeredGround, type Ground, type Pad } from '../collision/ground';
import { addBuilding, type BuildingExtras, type FeedSpot, type WaterCut } from './buildings';
import { addEnvironment, addFlatGround } from './environment';
import { addCloudSea, addFarMountains, viewDistance } from './farMountains';
import { addGate, addGateModel } from './gate';
import { staticModelUrl } from './staticModel';
import { addGrassAndRocks } from './grass';
import { grassBlocked } from './coLoaiTru';
import { addSoftGrassAndFlowers } from './coHoa';
import { addLawnExtras } from './thamCo';
import { addGarden, emptyGarden, type Garden3D } from './vuonLuong';
import { addTeaGarden } from './doiChe';
import { mergeSoft, mergeStatic } from './merge';
import { setLampGlow, setLampMode, tickWind } from './materials';
import { isColorManaged, isSoft } from './look';
import { createDayNight, type DayNight } from './apGio';
import { addNightSky } from './troiDem';
import { resetSignAtlas } from './signAtlas';
import { addCurbs, addPaths } from './paths';
import { addProps, DEN_DA_LIGHT_Y } from './props';
import { addLanternGlow, addRoomPools } from './quangDen';
import { addFloating } from './sky';
import type { Seat } from './seat';
import { addLanternStrings } from './dayDenLong';
import { addFences } from './lanCan';
import { addGameSign, addGameTable, type GameTable } from './gameTable';
import { addHocDuongModel } from './hocDuongModel';
import { hocDuong } from './kien_truc/hoc_duong';
import type { WalkInBuilder } from './kien_truc/vao_trong';
import { addRoomBuilding, addWalkIn, inRect, WALK_IN, type InteriorUse, type Room } from './rooms';
import { addHouseModel, houseFrame, type HouseReport } from './nhaModel';
import { addStairs, stairPads } from './stairs';
import { roomKinds, zoneAnchors, type SceneSpec, type ZoneAnchor } from './spec';
import { addTerrain } from './terrain';
import { buildHeightfield, type GroundY } from './terrainHeight';
import { addTrees } from './trees';
import { addStoneYard, addTeleport, type TeleportRing } from './truyenTong';
import { addPortalMarkers } from './vongCong';
import { addBounds } from './ranhDi';
import { addRockyKe } from './keDa';
import { addWaterways } from './waterways';
import { addWalls } from './walls';
import { addWater } from './water';
import { addWell } from './well';
import { vatNeo, type VatNeoSet } from './vatNeo';
import { RAU_CROPS, vatKey } from './vatTu';
import { CAY_QUANH, quanhKey } from './vatTuQuanh';
import { nhaOFront } from './kien_truc/nha_o';
import { GIAN_TRONG_DOOR_NAME } from './kien_truc/gian_trong';
// phần cảnh (Chợ Đêm, Rừng Nấm, nông trại… — `parts/`): dựng theo `stage`, thêm phần mới không sửa file này
import { SCENE_PARTS } from './parts';
import { PART_APIS, PART_BUILDS } from './parts/dung';
import type { PartApis, PartBuilder, PartBuilt, PartCtx, PartStage } from './partBuild';

/** Bán kính quầng đèn tối đa ban đêm (m) — quầng cộng màu tốn điểm ảnh trên máy yếu (kế hoạch 2026-11-14-ngay-dem). */
const NIGHT_GLOW_MAX = 1.1;
/** Quầng đèn trong gian (V-307): bán kính tối đa (m), độ đậm lúc đèn sáng hẳn. */
const ROOM_GLOW_MAX = 0.75;
const ROOM_GLOW_OPACITY = 0.7;

/** Cảnh đã dựng; trường của `PartApis` (vd. `farm`) đến từ phần cảnh (`partBuild.ts`). */
export interface World extends PartApis {
  /** mặt đất: đích của tia dò khi chạm để đi (sân phẳng hoặc lưới địa hình) */
  ground: THREE.Object3D;
  /** mặt đất cho nhân vật / camera: địa hình (hoặc phẳng y = 0) + nền nhà vào được */
  surface: Ground;
  /** nhà vào được (giảng đường, thư viện) */
  rooms: Room[];
  /** vị trí các vùng sự kiện, neo theo nhà trong đặc tả */
  zoneAnchors: ZoneAnchor[];
  /** chỗ ngồi trong nhà vào được (án thư Tàng Thư Các — R-VA-4), toạ độ cảnh */
  seats: Seat[];
  /** bàn chơi khu giao lưu (R-GIAO-1) */
  gameTables: GameTable[];
  /** vòng trận truyền tống (`teleport.enabled`) */
  teleport: TeleportRing | null;
  /** vườn rau Nhà của ta (`garden.enabled`, R-VUON-1): đất + rào + thùng + lớp cây — `homeGarden.ts` đổi dáng cây; cảnh nông trại không vườn → vườn rỗng (V-137); còn lại `null` */
  garden: Garden3D | null;
  /** mương khúc thuỷ: đường (róc rách — R-AM-3) */
  channels: ChannelSet;
  /** ngày đêm (`dayNight.enabled`): áp giờ lên cảnh — `web/src/ngayDem.ts` gọi; tắt = `null` (luôn ban ngày) */
  dayNight: DayNight | null;
  /** chỗ cho cá ăn (thuỷ tạ Mặc Trì — R-AO-1, V-317), toạ độ cảnh */
  feeds: FeedSpot[];
  /** hộp bao nhà kín `nha-o` (`closed`, toạ độ cảnh — mái, tường, cửa; model co vừa khung này): chạm nhà để vào (R-NHA-1, V-96) */
  closedHouses: { id: string; box: THREE.Box3 }[];
  /** model nhà (`buildings[].model`, V-88) nạp xong / lỗi (đã về bản khối); không có model → xong ngay. Màn tải chờ ≤ 2 s */
  ready: Promise<HouseReport[]>;
  /** vật mang từ (học từ vật — L-?1): hộp bao thế giới theo khoá chỗ gắn `vatKey` */
  vatNeo: VatNeoSet;
  /** giờ khắc trên bệ + ô sáng nhật quỹ (R-HUD-6): main đẩy giờ đã định dạng (`gioKhacNhatQuy`) + chỉ số canh giờ mỗi khung;
   *  chỉ vẽ lại ảnh khi chữ đổi (mỗi phút) */
  datGioNhatQuy(gio: { so: string; canh: string }, chi: number): void;
  /** gọi mỗi khung hình: khói lò đan, mây, đảo nổi, mờ mái nhà khi `player` đứng trong; `eye` = vị trí camera (LOD cây chùm) */
  update(dt: number, player?: { x: number; y?: number; z: number }, eye?: { x: number; y: number; z: number }): void;
}

/** Thời gian từng bước dựng (ms) theo tên bước — bước lặp (mỗi nhà) cộng dồn. `?debug` in ra (kế hoạch cưỡi hạc NV1). */
export type StepTimes = Map<string, number>;

type BuildArgs = [scene: THREE.Scene, colliders: Colliders, spec: SceneSpec, interiors?: Record<string, InteriorUse>, detail?: number];

/**
 * Dựng toàn bộ cảnh theo đặc tả. Mọi vật cản đăng ký vào `colliders`.
 * `interiors` (mã vùng → kiểu nội thất, do nội dung bài quyết) biến nhà neo vùng đó thành nhà vào được.
 * `detail`: mật độ chi tiết trang trí theo mức đồ hoạ (`quality.ts` `detailOf`): 1 đủ, 0,5 = cỏ hoa thưa một nửa, nước không gợn.
 * Chạy một mạch (Canvas 3D, bench, màn tải thường); `times` nhận thời gian từng bước.
 */
export function buildWorld(
  scene: THREE.Scene,
  colliders: Colliders,
  spec: SceneSpec,
  interiors: Record<string, InteriorUse> = {},
  detail = 1,
  times?: StepTimes,
): World {
  const steps = worldSteps(scene, colliders, spec, interiors, detail);
  let t = performance.now();
  for (;;) {
    const r = steps.next();
    const now = performance.now();
    times?.set(r.done ? 'ngay-dem' : r.value, (times.get(r.done ? 'ngay-dem' : r.value) ?? 0) + now - t);
    t = now;
    if (r.done) return r.value;
  }
}

/**
 * Như `buildWorld` nhưng nhường khung giữa các bước (`pause`) khi một loạt bước đã chạy quá `budgetMs` — hoạt cảnh bay
 * (R-HANH-5) vẫn vẽ trong lúc cảnh thật dựng ngầm. Bước dài hơn ngân sách vẫn chạy trọn (không cắt giữa một bước).
 */
export async function buildWorldStepped(args: BuildArgs, pause: () => Promise<void>, budgetMs = 10, times?: StepTimes, onStep?: (k: number) => void): Promise<World> {
  const steps = worldSteps(...args);
  let batch = performance.now();
  let t = batch;
  let n = 0;
  for (;;) {
    const r = steps.next();
    const now = performance.now();
    const name = r.done ? 'ngay-dem' : r.value;
    times?.set(name, (times.get(name) ?? 0) + now - t);
    t = now;
    if (r.done) return r.value;
    onStep?.(Math.min(1, ++n / STEP_ESTIMATE));
    if (now - batch > budgetMs) {
      await pause();
      batch = t = performance.now();
    }
  }
}

/** Số bước ước chừng của một cảnh (để báo tiến độ 0–1); cảnh nhiều nhà thì nhiều bước hơn — chỉ để hiện, kẹp ở 1. */
const STEP_ESTIMATE = 40;

function* worldSteps(
  scene: THREE.Scene,
  colliders: Colliders,
  spec: SceneSpec,
  interiors: Record<string, InteriorUse> = {},
  detail = 1,
): Generator<string, World, void> {
  const style = spec.buildingStyle;
  resetSignAtlas(); // biển của cảnh này vẽ vào một ảnh chung → 1 draw call
  vatNeo.reset(); // dấu vật mang từ của cảnh này (vatNeo.ts — L-?1)
  // có ngày đêm: đèn / cửa sổ dựng sẵn phần sáng, độ sáng đổi theo giờ (apGio.ts); không: sáng cố định `light.lampGlow`
  const dn = spec.dayNight.enabled;
  setLampMode(dn, spec.dayNight.dem.windowColor);
  setLampGlow(dn ? 0 : spec.light.lampGlow); // đèn dựng dưới đây (lampMaterial) sáng theo số này — 0 = ban ngày, không phát sáng
  const env = addEnvironment(scene, spec, viewDistance(spec));
  const hf = spec.terrain.enabled ? buildHeightfield(spec.terrain, spec.paths) : null;
  // ngoài lưới (vực) → 0; nhà, tường, lối đi nằm trên bục phẳng nên không cần độ cao riêng
  const groundY: GroundY | undefined = hf
    ? (x, z) => {
        const h = hf.heightAt(x, z);
        return Number.isFinite(h) ? h : 0;
      }
    : undefined;
  const ground = hf ? addTerrain(scene, spec, hf) : addFlatGround(scene, spec.ground);
  // trong nhà: mặt đất chỉ để dò điểm chạm (tap-to-move), không vẽ — ngoài phòng là nền một màu (spec.interior.backdrop)
  if (spec.interior.backdrop) ground.visible = false;
  // phần cảnh (`parts/`): dựng từng nhóm đúng chỗ cũ (`stage`), giữ thứ tự đăng ký
  const partCtx: PartCtx = { scene, colliders, spec, groundY, ground: groundY ?? (() => 0), detail };
  const parts: { def: PartBuilder; out: PartBuilt }[] = SCENE_PARTS.map((p) => ({ def: PART_BUILDS[p.key], out: {} }));
  const buildParts = (stage: PartStage): void => {
    for (const p of parts) if (p.def.stage === stage) p.out = p.def.build(partCtx);
  };
  const partPads = (first: boolean): Pad[] => parts.flatMap((p) => (!!p.def.padsFirst === first ? (p.out.pads ?? []) : []));
  yield 'dia-hinh';
  let waterways: (dt: number) => void = () => {};
  if (hf && groundY) {
    addStairs(scene, spec.terrain, style);
    addRockyKe(scene, spec.terrain, spec.paths, groundY, spec.trees.seed, spec.terrain.colors.rock); // kè đá khối (V-66)
    const soft = isSoft(spec.look);
    // cỏ / hoa / đá trang trí chỉ trên mặt cỏ (R-VA-7): mặt nạ chung mọi nền công trình — luống vườn / chè, sân lát, nền nhà,
    // ao, chuồng, đồ trang trí, vòng sáng… (`coLoaiTru.ts`)
    const noGrass = grassBlocked(spec);
    addGrassAndRocks(scene, spec.terrain, hf, spec.paths, !soft, noGrass);
    yield 'co-da';
    if (soft) addSoftGrassAndFlowers(scene, spec.terrain, hf, spec.paths, spec.look, detail, noGrass, spec.trees.crown === 'chum');
    if (soft) addLawnExtras(scene, spec, hf, detail, noGrass); // mặt cỏ B / C (V-348 — mẫu so; mặc định không thêm gì)
    yield 'co-hoa';
    waterways = addWaterways(scene, spec.terrain, style, groundY);
  }
  addFarMountains(scene, spec, detail);
  addCloudSea(scene, spec);
  yield 'nui-xa';
  // độ cao nền của nhà / cổng / ao / giếng: tâm của nó trên mặt đất (nằm trên bục → độ cao bục)
  const base = (x: number, z: number): number => (groundY ? groundY(x, z) : 0);
  addPaths(scene, spec.paths, style.path, groundY, style.pathLook === 'san' ? spec.ground : undefined);
  addCurbs(scene, spec, groundY);
  addWalls(scene, colliders, spec.walls, spec.wallSegments, style, groundY);
  yield 'loi-tuong';
  const kinds = roomKinds(spec.buildings, interiors);
  // cảnh mềm: mái / tầng trên nhà vào được nướng bóng + vật liệu mềm (phần thân gộp ở mergeSoft cuối hàm)
  const softLook = isSoft(spec.look) ? spec.look : undefined;
  const rooms: Room[] = [];
  /** nền + dốc của nhà kín (`closed` — V-68): đứng lên hiên được, không có "trong nhà" */
  const closedPads: Pad[] = [];
  /** chỗ ngồi + nền đi được của nhà không vào được (đình: nền đá, ghế tựa — V-66 B3) */
  const buildingSeats: Seat[] = [];
  const buildingPads: Pad[] = [];
  const waterCuts: WaterCut[] = SCENE_PARTS.flatMap((p) => ('waterCuts' in p && p.waterCuts ? p.waterCuts(spec) : []));
  const feeds: FeedSpot[] = [];
  const buildingUpdates: NonNullable<BuildingExtras['update']>[] = [];
  const houses: Promise<HouseReport>[] = [];
  const closedHouses: World['closedHouses'] = [];
  let dayNight: DayNight | null = null;
  for (const b of spec.buildings) {
    const n0 = scene.children.length; // phần nhà này thêm vào cảnh → hộp neo từ 家 / 茶 / 书… (L-?1)
    const use = b.zone && kinds[b.zone.id] ? interiors[b.zone.id] : undefined;
    // Học Đường: cỡ bảng buổi giảng theo đặc tả (V-243)
    const walkIn: WalkInBuilder | undefined =
      b.kind === 'hoc-duong' ? (g, bb, st, f, low) => hocDuong(g, bb, st, f, low, spec.camera.lecture.board) : b.kind ? WALK_IN[b.kind] : undefined;
    // nhà kín có model AI (V-88): va chạm / nền / biển như khối, hình model thêm sau khi gộp; thiếu file → khối
    const house = !use && b.kind === 'nha-o' && b.closed && b.model ? addHouseModel(scene, colliders, b, style, base(b.x, b.z), () => dayNight?.scan()) : null;
    if (house) {
      closedPads.push(...house.pads);
      houses.push(house.ready);
    } else if (use) rooms.push(addRoomBuilding(scene, colliders, b, style, use, base(b.x, b.z), softLook));
    else if (walkIn && b.closed) closedPads.push(...addWalkIn(scene, colliders, b, style, walkIn, base(b.x, b.z), softLook).pads);
    else if (walkIn) {
      const room = addWalkIn(scene, colliders, b, style, walkIn, base(b.x, b.z), softLook);
      rooms.push(room);
      // Học Đường: model AI thay hình ngoài khi có file (V-206 B2); chưa có → khối tạm
      if (b.kind === 'hoc-duong' && b.model) void addHocDuongModel(scene, b, style, scene.children[n0], room, base(b.x, b.z));
    }
    else {
      const extra = addBuilding(scene, colliders, b, style, base(b.x, b.z));
      buildingSeats.push(...extra.seats);
      buildingPads.push(...extra.pads);
      waterCuts.push(...(extra.cuts ?? []));
      feeds.push(...(extra.feeds ?? []));
      if (extra.update) buildingUpdates.push(extra.update);
    }
    if (b.kind === 'nha-o' && b.closed && !use) {
      const at = new THREE.Matrix4().compose(new THREE.Vector3(b.x, base(b.x, b.z), b.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ((b.rotY ?? 0) * Math.PI) / 180), new THREE.Vector3(1, 1, 1));
      closedHouses.push({ id: b.id, box: houseFrame(b, style).applyMatrix4(at) });
      // 门: cửa bức bàn gian giữa mặt tiền (model co vừa khung bản khối → cửa cùng chỗ) — L-?1
      const f = nhaOFront(b, style);
      const dw = f.doorway;
      vatNeo.markBox(vatKey.cuaVao(b.id), new THREE.Box3(new THREE.Vector3(-f.door / 2, dw.y, dw.z - dw.depth / 2), new THREE.Vector3(f.door / 2, dw.y + dw.h, dw.z + dw.depth / 2)).applyMatrix4(at));
    }
    const exit = scene.children.slice(n0).map((o) => o.getObjectByName(GIAN_TRONG_DOOR_NAME)).find((o) => !!o);
    if (exit) vatNeo.mark(vatKey.cuaVao(b.id), exit); // 门 trên hai cánh cửa ra gian trong
    const shut = closedHouses.find((h) => h.id === b.id);
    if (house && shut) vatNeo.markBox(vatKey.nha(b.id), shut.box); // model nạp sau, co vừa khung này
    else vatNeo.mark(vatKey.nha(b.id), scene.children.slice(n0));
    yield 'nha';
  }
  const gameTables = spec.gameTables.flatMap((t) => {
    const n0 = scene.children.length;
    const made = addGameTable(scene, colliders, t, style, base(t.x, t.z));
    vatNeo.mark(vatKey.ban(t.id), scene.children.slice(n0)); // 桌子 trên đúng bàn chơi (V-202)
    return made;
  });
  for (const t of spec.gameTables) if (t.sign) addGameSign(scene, colliders, t.sign, style, base(t.sign.x, t.sign.z));
  // biển chỗ vào trò từ vựng 2D (R-TRO-1, V-262) — cùng biển gỗ đứng của bàn chơi
  for (const t of spec.troTuVung) if (!t.npc) addGameSign(scene, colliders, { x: t.x, z: t.z, rotY: t.rotY, han: '', name: t.name }, style, base(t.x, t.z));
  for (const g of spec.gates) {
    // cổng model AI: nạp sau (không qua mergeStatic); thiếu file / nạp lỗi → cổng khối (thêm sau gộp, vài draw call)
    const url = g.model ? staticModelUrl(g.model) : null;
    if (g.model && !url) console.warn(`gates: thiếu design/models/${g.model}.glb — cổng "${g.id}" dùng bản khối`);
    // cổng mang từ 门: neo theo hình thật (L-?1)
    const blocks = (): void => {
      const n0 = scene.children.length;
      addGate(scene, colliders, g, style, base(g.x, g.z));
      vatNeo.mark(vatKey.cong(g.id), scene.children.slice(n0));
    };
    if (!url) blocks();
    else
      addGateModel(scene, colliders, g, url, base(g.x, g.z))
        .then((m) => vatNeo.mark(vatKey.cong(g.id), m))
        .catch((e: unknown) => {
          console.warn(`gates: nạp model cổng "${g.id}" lỗi — dùng bản khối`, e);
          blocks();
        });
  }
  yield 'ban-cong';
  // đài đá thấp (V-66 B3): mương, vật, chỗ ngồi trong chân đài nằm trên mặt đài
  const terracePads = addTerraces(scene, spec.terraces, style.stone, style.base, groundY ?? (() => 0));
  const onTop = onTerraces(spec.terraces, groundY ?? (() => 0));
  addWater(scene, colliders, spec.water, style, groundY, isSoft(spec.look) ? { look: spec.look, sky: spec.sky.middle, ripple: detail >= 1 } : undefined, waterCuts);
  const bridgePads = addBridges(scene, colliders, spec.bridges, style, groundY);
  const stepPads = hf ? stairPads(spec.terrain) : []; // bậc `pad: true` (V-223)
  const fauna = addFauna(scene, spec, groundY);
  const channels = addChannels(scene, spec.channels, style, onTop);
  addGalleries(scene, colliders, spec.galleries, groundY);
  const mirages = addMirages(scene, spec.mirages);
  const rampartPads = addRamparts(scene, colliders, spec.ramparts, spec.walls, groundY);
  if (spec.terrain.enabled) addPlateauRails(scene, colliders, spec.terrain, spec.railGaps, spec.alcoves);
  const alcovePads = hf ? addAlcoves(scene, colliders, spec.alcoves) : []; // hốc núi (V-244)
  yield 'nuoc-cau';
  const props = addProps(scene, colliders, spec.props, style, spec.trees, onTop, spec.sundialZodiac);
  buildParts('do-vat'); // Tháp Sáo Trúc (V-113)
  const outdoorSeats = addOutdoorSeats(scene, spec.seats, style.stone, onTop);
  yield 'do-vat';
  const trees = addTrees(scene, colliders, spec.trees, groundY, spec.look, detail);
  const tea = addTeaGarden(scene, colliders, spec, groundY, detail); // Đồi Chè: luống + bướm + sương (V-46)
  // Vườn rau (V-52); cảnh nông trại không luống (V-137) → vườn rỗng để dùng chung HUD vườn (tấm báo, chữ nổi, cửa hàng gia viên)
  const garden = spec.garden.enabled
    ? addGarden(scene, colliders, spec.garden, spec.look, groundY, spec.trees.crown === 'chum')
    : spec.farm.enabled
      ? emptyGarden(scene, spec.garden, spec.look)
      : null;
  // 菜: luống đang có rau (lớp cây đổi theo luật vườn lúc chạy) — L-?1
  if (garden && spec.garden.enabled) {
    vatNeo.setParts(vatKey.rau, () => garden.crops.plantTops(RAU_CROPS));
    vatNeo.setParts(vatKey.dua, () => garden.crops.plantTops(['dua'], ['chin'])); // 西瓜: luống dưa hấu đang chín (V-202)
    for (const k of CAY_QUANH) vatNeo.setParts(quanhKey.cay(k), () => garden.crops.plantTops([k])); // 南瓜 玉米 萝卜 水稻 菊花
  }
  buildParts('vuon'); // nông trại (V-114)
  buildParts('cay'); // Rừng Nấm Tiên (V-109), Đỉnh Hạc Bay (V-111)
  yield 'cay';
  const lanternSpots = addLanternStrings(scene, colliders, spec, groundY);
  // đèn trong gian (V-307): quầng giả chung với đèn lồng ngoài trời + đĩa sáng ấm trên sàn (1 draw call); mức Thấp bỏ (R-NGAY-3)
  const roomLights = rooms.flatMap((r) => (r.lights ? [r.lights] : []));
  if (dn ? detail >= 1 : spec.light.lampGlow > 0) {
    const pool = spec.light.roomPool;
    const all = roomLights.flatMap((l) => l.pools);
    addRoomPools(scene, all, pool.color, pool.opacity, dn, spec.light.lampGlow);
    // nhuộm ấm vách + trần (nhân màu) — 1 draw call
    addRoomPools(scene, all.filter((p) => p.kind !== 'san'), pool.tint, pool.tintOpacity, dn, spec.light.lampGlow, true);
    // quầng quanh lòng đèn trong gian: riêng một lớp màu cam ấm (không trắng), nhỏ hơn quầng ngoài trời — 1 draw call
    if (isSoft(spec.look)) {
      const look = { ...spec.look, lanternGlow: { color: pool.color, size: Math.min(spec.look.lanternGlow.size, ROOM_GLOW_MAX) } };
      const inGlow = addLanternGlow(scene, roomLights.flatMap((l) => l.glow), look, dn ? 1 : spec.light.lampGlow);
      if (inGlow && dn) {
        const m = inGlow.material as THREE.MeshBasicMaterial;
        m.userData.lampOpacity = ROOM_GLOW_OPACITY; // apGio: độ mờ theo giờ, ban ngày ẩn
        m.opacity = 0;
        m.visible = false;
      }
    }
  }
  buildParts('den'); // Chợ Đêm Đèn Hoa (V-108), Thành Cát Ngủ Quên (V-112), Long Cung (V-110)
  let glow: THREE.InstancedMesh | null = null;
  // ngày đêm: quầng dựng sẵn, mờ theo giờ; mức Thấp bỏ quầng (R-NGAY-3)
  if (isSoft(spec.look) && (dn ? detail >= 1 : spec.light.lampGlow > 0)) {
    // quầng sáng giả: đèn lồng trên dây + hộp đèn đèn đá (quangDen.ts) — chỉ khi đèn đang sáng (`light.lampGlow`)
    const stone = spec.props.filter((p) => p.kind === 'den-da').map((p) => new THREE.Vector3(p.x, (p.y ?? base(p.x, p.z)) + DEN_DA_LIGHT_Y * (p.scale ?? 1), p.z));
    glow = addLanternGlow(scene, [...lanternSpots, ...stone, ...parts.flatMap((p) => p.out.glow ?? [])], spec.look, dn ? 1 : spec.light.lampGlow, dn ? NIGHT_GLOW_MAX : Infinity);
  }
  addFences(scene, colliders, spec, groundY);
  if (spec.well.enabled) addWell(scene, colliders, spec.well, base(spec.well.x, spec.well.z));
  const teleport = spec.teleport.enabled ? addTeleport(scene, colliders, spec.teleport, groundY) : null;
  // sân đá trống chỗ vòng trận cũ ở vùng — bãi hạc đáp (V-65)
  if (spec.stoneYard.enabled) addStoneYard(scene, spec.stoneYard, groundY);
  addBounds(colliders, spec.bounds); // ranh đi được của vùng (V-66)
  // vòng sáng + nhãn ở cổng đi bộ có `label` (R-HANH-4, V-39)
  // vòng nằm trên mặt đi được: bến ván / cầu / bậc có tấm (V-223 — vòng "Về nhà" trên bến gỗ giữa biển mây), ngoài đó mặt đất
  const deckGround = new LayeredGround(hf, [...stepPads, ...bridgePads]);
  const portalMarks = addPortalMarkers(scene, spec.portals, spec.teleport.colors, hf ? (x, z) => deckGround.heightAt(x, z) : groundY, spec.portalRing);
  const floating = addFloating(scene, spec.floating, style, spec.trees.leaves[1], spec.trees.seed, spec.look);
  yield 'den-vong';
  // dựng xong mới gộp: khối đứng yên cùng vật liệu → một draw call (scene/merge.ts). Đã thử gộp theo ô (2026-11-14):
  // tam giác gần như không giảm, draw call tăng — phần nặng là địa hình + model người, không phải khối gộp.
  // cảnh mềm: khối Lambert tĩnh khác màu → một khối vật liệu mềm (bóng nướng vào màu đỉnh) trước khi gộp phần còn lại
  vatNeo.freeze(scene); // hộp vật mang từ chụp trước khi gộp (gộp xoá lưới gốc)
  if (isSoft(spec.look)) {
    mergeSoft(scene, new Set([ground]), spec.look, base);
    yield 'gop-mem';
  }
  mergeStatic(scene, new Set([ground]));
  yield 'gop';
  // trăng + sao (mức Thấp: không sao — R-NGAY-4) và bộ áp giờ — dựng sau khi gộp: chỉ đổi số / màu, không dựng lại
  dayNight = dn
    ? createDayNight(scene, spec, env, {
        glow,
        sky: addNightSky(scene, spec.dayNight, viewDistance(spec) * 0.72, detail >= 1),
        colorManaged: isColorManaged(spec.look),
        hourly: tea?.hour,
      })
    : null;
  return {
    vatNeo,
    dayNight,
    ready: Promise.all(houses),
    closedHouses,
    feeds,
    garden,
    ...(Object.assign({ ...PART_APIS }, ...parts.map((p) => p.out.api)) as PartApis),
    ground,
    surface: new LayeredGround(hf, [...(teleport?.pads ?? []), ...bridgePads, ...stepPads, ...alcovePads, ...partPads(true), ...terracePads, ...buildingPads, ...rampartPads, ...rooms.flatMap((r) => r.pads), ...closedPads, ...partPads(false)]),
    rooms,
    seats: [...rooms.flatMap((r) => r.seats ?? []), ...buildingSeats, ...outdoorSeats, ...props.seats],
    gameTables,
    channels,
    zoneAnchors: zoneAnchors(spec.buildings, kinds),
    teleport,
    datGioNhatQuy: props.datGio,
    update(dt, player, eye) {
      tickWind(dt);
      props(dt);
      trees(dt, player, eye);
      floating(dt);
      waterways(dt);
      fauna(dt);
      tea?.update(dt);
      channels.update(dt);
      mirages(dt);
      for (const p of parts) p.out.update?.(dt, player, eye); // phần cảnh, thứ tự đăng ký
      teleport?.update(dt);
      portalMarks(dt, player);
      for (const r of rooms) r.update(dt, !!player && inRect(r.floor, player.x, player.z), player?.y, eye);
      if (eye) for (const u of buildingUpdates) u(eye);
    },
  };
}
