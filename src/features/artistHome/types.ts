export interface PayingShipTodo {
  id: string;
  title: string;
  pendingPeople: number;
  pendingQuantity: number;
  paymentDeadline?: string;
  canRemind: boolean;
  nextReminderAvailableAt?: string;
}

export interface ShippingTodo {
  id: string;
  title: string;
  countryLabel: string;
}

export interface ArtistHomeData {
  hasShips: boolean;
  todoCount: number;
  payingShip?: PayingShipTodo;
  shipping?: ShippingTodo;
}
