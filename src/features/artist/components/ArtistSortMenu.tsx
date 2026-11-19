import { SORT_LABEL } from "@/features/artist/constants";
import type { ArtistSort } from "@/features/artist/types";
import SortMenu from "@/shared/components/ui/SortMenu";

interface ArtistSortMenuProps {
  value: ArtistSort;
  onChange: (sort: ArtistSort) => void;
}

export default function ArtistSortMenu({ value, onChange }: ArtistSortMenuProps) {
  return <SortMenu value={value} labels={SORT_LABEL} onChange={onChange} />;
}
