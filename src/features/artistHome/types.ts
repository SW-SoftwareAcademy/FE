export interface PayingShipTodo {
  id: string;
  title: string;
  totalPeople: number;
  paidPeople: number;
  waitingQuantity: number;
  remainingLabel: string;
}

export interface ShippingTodo {
  id: string;
  title: string;
  countryLabel: string;
}

export interface ProposalTodo {
  count: number;
  breakdown: string;
}

export interface ArtistHomeData {
  hasShips: boolean;
  payingShip?: PayingShipTodo;
  shipping?: ShippingTodo;
  proposals?: ProposalTodo;
}
