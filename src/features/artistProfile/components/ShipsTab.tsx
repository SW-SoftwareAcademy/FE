import { useState } from "react";
import { ScrollView, View } from "react-native";
import PastShipRow from "@/features/artistProfile/components/PastShipRow";
import ShipCard from "@/features/artistProfile/components/ShipCard";
import type { ArtistShip, ShipStatus } from "@/features/artistProfile/types";
import SurveyCard from "@/features/survey/components/SurveyCard";
import type { Survey } from "@/features/survey/types";
import Chip from "@/shared/components/ui/Chip";
import Text from "@/shared/components/ui/Text";

type ShipFilter = ShipStatus | "survey";

const FILTERS: { key: ShipFilter; label: string }[] = [
  { key: "survey", label: "수요조사 중" },
  { key: "recruiting", label: "모집 중" },
  { key: "paying", label: "결제 진행 중" },
  { key: "closed", label: "모집 마감" },
];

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
        key === "survey" ? surveys.length > 0 : ships.some((ship) => ship.status === key),
      )?.key ?? "recruiting",
  );
  const visible = ships.filter((ship) => ship.status === filter);
  const completed = ships.filter((ship) => ship.status === "closed");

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
      ) : filter === "closed" ? (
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
