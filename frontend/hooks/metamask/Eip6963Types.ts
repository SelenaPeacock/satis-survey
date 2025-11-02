import type { Eip1193Provider } from "ethers";

export type Eip6963ProviderDetail = {
  info: {
    uuid: string;
    name: string;
    icon: string;
    rdns: string;
  };
  provider: Eip1193Provider;
};

export type Eip6963AnnounceProviderEvent = {
  detail: Eip6963ProviderDetail;
} & Event;


