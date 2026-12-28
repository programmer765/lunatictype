import type { ErrorCodesType } from "./Codes";

export interface ErrorState {
  showAlert: boolean;
  message: string;
  code: ErrorCodesType;
  home: boolean;
  refresh: boolean;
}
