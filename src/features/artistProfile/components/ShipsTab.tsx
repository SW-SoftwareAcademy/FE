import { useState } from "react";
import { ScrollView, View } from "react-native";
import PastShipRow from "@/features/artistProfile/components/PastShipRow";
import ShipCard from "@/features/artistProfile/components/ShipCard";
import type { ArtistShip, ShipStatus } from "@/features/artistProfile/types";
import SurveyCard from "@/features/survey/components/SurveyCard";
import type { Survey } from "@/features/survey/types";
import Chip from "@/shared/components/ui/Chip";
import Text from "@/shared/components/ui/Text";

type ShipFilter = "survey" | "upcoming" | "sailing" | "completed";

// 칩마다 묶는 배 상태 (서버 status 필터의 UPCOMING·SAILING·COMPLETED 와 같은 기준)
// 실패한 배는 변환 단계에서 빠지므로 출항 완료에는 발송 완료만 남는다
const FILTER_STATUSES: Record<Exclude<ShipFilter, "survey">, ShipStatus[]> = {
  upcoming: ["recruiting", "paying"],
  sailing: ["producing"],
  completed: ["shipped"],
};

const FILTERS: { key: ShipFilter; label: string }[] = [
  { key: "survey", label: "수요조사" },
  { key: "upcoming", label: "출항 예정" },
  { key: "sailing", label: "출항중" },
  { key: "completed", label: "출항 완료" },
];

const inFilter = (ship: ArtistShip, filter: Exclude<ShipFilter, "survey">) =>
  FILTER_STATUSES[filter].includes(ship.status);

function NextShipNotice() {
  return (
    <View className="mx-5 items-center rounded-xl bg-tint/50 py-6">
      <Text className="font-bold text-[15px]">다음 배를 준비 중이에요</Text>
      <Text className="mt-1.5 text-[12px] text-sub">팔로우하면 새 배가 뜰 때 바로 알려드려요</Text>
    </View>
  );
}

function PastShips({ ships }: { ships: ArtistShip[] }) {
  if (ships.length === 0) return null;

  return (
    <View className="mt-8">
      <Text className="mb-2 px-5 font-bold text-[15px]">지난 배</Text>
      {ships.map((ship) => (
        <PastShipRow key={ship.id} ship={ship} />
      ))}
    </View>
  );
}

export default function ShipsTab({ ships, surveys }: { ships: ArtistShip[]; surveys: Survey[] }) {
  const [filter, setFilter] = useState<ShipFilter>(
    () =>
      FILTERS.find(({ key }) =>
        key === "survey" ? surveys.length > 0 : ships.some((ship) => inFilter(ship, key)),
      )?.key ?? "upcoming",
  );
  const visible = filter === "survey" ? [] : ships.filter((ship) => inFilter(ship, filter));
  const completed = ships.filter((ship) => inFilter(ship, "completed"));

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-5 pb-6 pt-4"
      >
        {FILTERS.map(({ key, label }) => (
          <Chip key={key} label={label} selected={key === filter} onPress={() => setFilter(key)} />
        ))}
      </ScrollView>
      {filter === "survey" ? (
        surveys.length > 0 ? (
          surveys.map((survey) => <SurveyCard key={survey.id} survey={survey} />)
        ) : (
          <>
            <NextShipNotice />
            <PastShips ships={completed} />
          </>
        )
      ) : filter === "completed" ? (
        completed.length > 0 ? (
          <PastShips ships={completed} />
        ) : (
          <NextShipNotice />
        )
      ) : visible.length > 0 ? (
        visible.map((ship) => <ShipCard key={ship.id} ship={ship} />)
      ) : (
        <>
          <NextShipNotice />
          <PastShips ships={completed} />
        </>
      )}
    </View>
  );
}
