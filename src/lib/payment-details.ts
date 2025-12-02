
export type MobileMoneyAccount = {
  name: string;
  number: string;
};

export type PaymentDetails = {
  orange: MobileMoneyAccount;
  mtn: MobileMoneyAccount;
};

// This object is now the single source of truth for payment details.
// The admin dashboard will edit this, and the buy currency page will read from it.
export let paymentDetails: PaymentDetails = {
  orange: {
    name: "Amos Kortu",
    number: "0778451835",
  },
  mtn: {
    name: "Kortu Joseph",
    number: "0886567961",
  },
};
