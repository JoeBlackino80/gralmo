import type { Flight, Passenger, Reservation } from "./booking";

export interface ProviderOrder {
  id?: string;
  live_mode?: boolean;
  booking_reference?: string | null;
  type?: "instant" | "hold";
  total_amount?: string;
  total_currency?: string;
  payment_status?: {
    awaiting_payment?: boolean;
    payment_required_by?: string | null;
  };
}

/** Internal GRALMO order reference. This is deliberately not an airline PNR. */
export function makeGralmoReference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const random = new Uint32Array(5);
  crypto.getRandomValues(random);
  return "GRL" + Array.from(random, (value) => chars[value % chars.length]).join("");
}

export function buildProviderOrderRequest(
  flight: Flight,
  passengers: Passenger[],
  type: "hold" | "instant",
) {
  if (!flight.sourceOfferId || !flight.live || !flight.bookable) {
    throw new Error("A current live provider offer is required");
  }
  if (type === "hold" && !flight.holdEligible) {
    throw new Error("This provider offer does not support a hold order");
  }
  if (type === "instant") {
    throw new Error("Instant orders require the provider payment flow");
  }
  if (!passengers.length || (flight.providerPassengers?.length ?? 0) < passengers.length) {
    throw new Error("Provider passenger IDs do not match the passenger count");
  }

  return {
    data: {
      type,
      selected_offers: [flight.sourceOfferId],
      passengers: passengers.map((passenger, index) => {
        const providerPassenger = flight.providerPassengers?.[index];
        if (!providerPassenger?.id) throw new Error("Provider passenger ID is missing");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(passenger.bornOn ?? "")) {
          throw new Error("Passenger birth date is required");
        }
        if (!passenger.title || !passenger.gender) {
          throw new Error("Passenger title and gender are required");
        }
        return {
          id: providerPassenger.id,
          given_name: passenger.firstName.trim(),
          family_name: passenger.lastName.trim(),
          email: passenger.email.trim(),
          phone_number: passenger.phone.trim(),
          born_on: passenger.bornOn,
          title: passenger.title,
          gender: passenger.gender,
        };
      }),
    },
  };
}

export function reservationFromProviderOrder(
  order: ProviderOrder,
  context: {
    flight: Flight;
    passengers: Passenger[];
    reference: string;
    createdAt: number;
  },
): Reservation {
  if (order.live_mode !== true) {
    throw new Error("A test or non-live provider order cannot create a real reservation");
  }
  if (!order.booking_reference || typeof order.booking_reference !== "string") {
    throw new Error("Provider order is missing booking_reference");
  }
  if (!order.id) throw new Error("Provider order is missing id");
  const total = Number(order.total_amount);
  if (!Number.isFinite(total) || total < 0) throw new Error("Provider order total is invalid");

  const paymentRequiredBy = order.payment_status?.payment_required_by;
  const holdUntil = order.type === "hold" ? Date.parse(paymentRequiredBy ?? "") : null;
  if (order.type === "hold" && (holdUntil === null || !Number.isFinite(holdUntil))) {
    throw new Error("Provider hold order is missing payment_required_by");
  }

  return {
    code: context.reference,
    airlinePnr: order.booking_reference,
    provider: "duffel",
    providerOrderId: order.id,
    providerLive: true,
    flightId: context.flight.id,
    snapshot: context.flight,
    fare: "light",
    passengers: context.passengers,
    holdHours: holdUntil === null ? 0 : Math.round((holdUntil - context.createdAt) / 3600000),
    holdFee: 0,
    total,
    currency: order.total_currency ?? context.flight.currency ?? "EUR",
    paid: order.payment_status?.awaiting_payment === false,
    createdAt: context.createdAt,
    holdUntil,
    status: "active",
  };
}

export function verificationUrl(reservation: Reservation): string {
  const lastName = reservation.passengers[0]?.lastName.trim() ?? "";
  return `https://gralmo.com/verify?ref=${encodeURIComponent(reservation.code)}&lastName=${encodeURIComponent(lastName)}`;
}
