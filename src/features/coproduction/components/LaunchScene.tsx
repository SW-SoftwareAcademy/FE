import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { BOAT_SEAT_COUNT } from "@/features/coproduction/constants";
import { BOAT_IMAGES, SEAT_SPRITES, SEATS } from "@/features/coproduction/lib/boatSprites";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

const LAUNCH_IMAGES = {
  pierDeck: require("@/assets/images/made/launch/pier-deck.webp"),
  pierPost: require("@/assets/images/made/launch/pier-post.webp"),
  signPost: require("@/assets/images/made/launch/sign-post.webp"),
  wakeA: require("@/assets/images/made/launch/wake-a.webp"),
  wakeB: require("@/assets/images/made/launch/wake-b.webp"),
};

const SCENE_WIDTH = 350;
const SCENE_HEIGHT = 260;
const BOAT_TOP = 72;
const WAVE_TOP = 232;
const WAVE_TILE = 64;
const TICK_MS = 50;
const CUT_ALL_PAID_MS = 500;
const CUT_DEPART_MS = 1000;
const LOOP_START_MS = 1500;
const LOOP_MS = 3000;
const LOOP_MOVE_MS = 2000;
const DOCK_LEFT = 112;

export type LaunchPhase = "waiting" | "allPaid" | "launched";

export const getLaunchPhase = (elapsed: number): LaunchPhase => {
  if (elapsed < CUT_ALL_PAID_MS) return "waiting";
  if (elapsed < CUT_DEPART_MS) return "allPaid";
  return "launched";
};

export function useLaunchClock() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setElapsed((prev) => prev + TICK_MS), TICK_MS);

    return () => clearInterval(timer);
  }, []);

  const skip = () => setElapsed(LOOP_START_MS);

  return { elapsed, skip };
}

const getBoatLeft = (elapsed: number) => {
  if (elapsed < CUT_DEPART_MS) return 0;
  if (elapsed < LOOP_START_MS) {
    const progress = Math.floor((elapsed - CUT_DEPART_MS) / 100) + 1;
    return Math.min(DOCK_LEFT, progress * 23);
  }

  const loop = (elapsed - LOOP_START_MS) % LOOP_MS;

  return DOCK_LEFT + (loop < LOOP_MOVE_MS ? Math.floor(loop / 200) * 6 : 60);
};

export default function LaunchScene({ elapsed }: { elapsed: number }) {
  const phase = getLaunchPhase(elapsed);
  const launched = phase === "launched";
  const loop = Math.max(0, elapsed - LOOP_START_MS) % LOOP_MS;
  const moving = !launched || loop < LOOP_MOVE_MS;
  const step = Math.floor(elapsed / 250);
  const bobOffset = moving && Math.floor(elapsed / 500) % 2 === 1 ? 2 : 0;
  const boatLeft = getBoatLeft(elapsed);
  const seats = phase === "waiting" ? BOAT_SEAT_COUNT - 1 : BOAT_SEAT_COUNT;

  return (
    <View style={styles.scene}>
      <View style={{ width: SCENE_WIDTH, height: SCENE_HEIGHT }}>
        <View style={[styles.boat, { left: boatLeft }]}>
          {SEATS.slice(0, seats).map((seat, index) => (
            <Image
              key={index}
              source={BOAT_IMAGES.passengers[SEAT_SPRITES[index] - 1]}
              style={{
                position: "absolute",
                left: seat.left,
                top: seat.top + bobOffset,
                width: 28,
                height: 30,
              }}
            />
          ))}
          <Image
            source={BOAT_IMAGES.boatman}
            style={{ position: "absolute", left: 21, top: 56 + bobOffset, width: 78, height: 87 }}
          />
          <Image
            source={BOAT_IMAGES.hull}
            style={{ position: "absolute", left: 15, top: 99 + bobOffset, width: 320, height: 76 }}
          />
        </View>
        {launched && (
          <>
            <Image source={LAUNCH_IMAGES.signPost} style={[styles.abs, styles.signPost]} />
            <View style={[styles.abs, styles.signShadow]} />
            <View style={[styles.abs, styles.sign]}>
              <Text style={styles.signText}>출항 완료</Text>
            </View>
            <Image
              source={LAUNCH_IMAGES.pierPost}
              style={[styles.abs, styles.post, { left: 12 }]}
            />
            <Image
              source={LAUNCH_IMAGES.pierPost}
              style={[styles.abs, styles.post, { left: 80 }]}
            />
            <Image source={LAUNCH_IMAGES.pierDeck} style={[styles.abs, styles.deck]} />
          </>
        )}
        <View style={[styles.abs, styles.waves, { left: moving ? -8 * (step % 8) : 0 }]}>
          {Array.from({ length: Math.ceil(SCENE_WIDTH / WAVE_TILE) + 2 }, (_, index) => (
            <Image key={index} source={BOAT_IMAGES.wave} style={{ width: WAVE_TILE, height: 24 }} />
          ))}
        </View>
        {launched && (
          <Image
            source={step % 2 === 0 ? LAUNCH_IMAGES.wakeA : LAUNCH_IMAGES.wakeB}
            style={[styles.abs, styles.wake, { left: boatLeft - 32 }]}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: {
    alignItems: "center",
    overflow: "hidden",
    borderRadius: 14,
    backgroundColor: "#F6F2E8",
    height: SCENE_HEIGHT,
  },
  abs: { position: "absolute" },
  boat: { position: "absolute", top: BOAT_TOP, width: SCENE_WIDTH, height: 192 },
  waves: { top: WAVE_TOP, height: 24, flexDirection: "row" },
  deck: { left: 0, top: 192, width: 112, height: 12 },
  post: { top: 204, width: 8, height: 40 },
  signPost: { left: 40, top: 132, width: 8, height: 60 },
  signShadow: { left: 18, top: 110, width: 68, height: 28, backgroundColor: "#3B2C24" },
  sign: {
    left: 16,
    top: 108,
    width: 68,
    height: 28,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  signText: { color: colors.ink, fontSize: 12, fontFamily: "NotoSansKR-Bold" },
  wake: { top: 172, width: 80, height: 40 },
});
