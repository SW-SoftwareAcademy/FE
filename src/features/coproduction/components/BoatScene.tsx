import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { BOAT_SEAT_COUNT } from "@/features/coproduction/constants";
import { BOAT_IMAGES, SEAT_SPRITES, SEATS } from "@/features/coproduction/lib/boatSprites";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

const SCENE_WIDTH = 350;
const SCENE_HEIGHT = 191;
const STEP_MS = 250;
const STEPS = 8;
const WAVE_STEP = 8;
const WAVE_TILE = 64;
interface BoatSceneProps {
  filledSeats: number;
  mySeat?: number;
  docked?: boolean;
}

const PIER = {
  deck: require("@/assets/images/made/launch/pier-deck.webp"),
  post: require("@/assets/images/made/launch/pier-post.webp"),
};

export default function BoatScene({ filledSeats, mySeat, docked = false }: BoatSceneProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (docked) return;

    const timer = setInterval(() => setStep((prev) => (prev + 1) % STEPS), STEP_MS);

    return () => clearInterval(timer);
  }, [docked]);

  const bobOffset = Math.floor(step / 2) % 2 === 1 ? 2 : 0;
  const seats = Math.max(0, Math.min(BOAT_SEAT_COUNT, filledSeats));

  return (
    <View className="items-center overflow-hidden bg-[#F6F2E8]" style={{ height: SCENE_HEIGHT }}>
      <View style={{ width: SCENE_WIDTH, height: SCENE_HEIGHT }}>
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
              opacity: docked ? 0.4 : 1,
            }}
          />
        ))}
        <Image
          source={BOAT_IMAGES.boatman}
          style={{
            position: "absolute",
            left: 21,
            top: 56 + bobOffset,
            width: 78,
            height: 87,
            opacity: docked ? 0.4 : 1,
          }}
        />
        <Image
          source={BOAT_IMAGES.hull}
          style={{ position: "absolute", left: 15, top: 99 + bobOffset, width: 320, height: 76 }}
        />
        {docked && (
          <>
            <Image source={PIER.post} style={[styles.pierPost, { left: 12 }]} />
            <Image source={PIER.post} style={[styles.pierPost, { left: 80 }]} />
            <Image source={PIER.deck} style={styles.pierDeck} />
          </>
        )}
        <View
          className="absolute flex-row"
          style={{ left: -WAVE_STEP * step, top: 159, height: 24 }}
        >
          {Array.from({ length: Math.ceil(SCENE_WIDTH / WAVE_TILE) + 2 }, (_, index) => (
            <Image key={index} source={BOAT_IMAGES.wave} style={{ width: WAVE_TILE, height: 24 }} />
          ))}
        </View>
        {mySeat !== undefined && mySeat < seats && (
          <View
            style={[
              styles.myBadge,
              { left: SEATS[mySeat].left + 3, top: SEATS[mySeat].top - 6 + bobOffset },
            ]}
          >
            <Text style={styles.myBadgeText}>나</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pierDeck: { position: "absolute", left: 0, top: 140, width: 112, height: 12 },
  pierPost: { position: "absolute", top: 152, width: 8, height: 40 },
  myBadge: {
    position: "absolute",
    width: 22,
    height: 14,
    borderRadius: 4,
    backgroundColor: colors.terra,
    alignItems: "center",
    justifyContent: "center",
  },
  myBadgeText: { color: colors.card, fontSize: 11, lineHeight: 14, fontFamily: "NotoSansKR-Bold" },
});
