//

import dayjs from "dayjs";
import {ComponentProps, ReactElement, cloneElement, useCallback, useContext} from "react";
import type {Toast} from "./toast";
import {toastGlobalContext} from "./toast-global-context";


export type DispatchToast = (element: ReactElement<any>) => void;

export function useToast(): DispatchToast {
  const {setToastElements} = useContext(toastGlobalContext);
  const dispatchToast = useCallback((element: ReactElement<any>) => {
    const id = dayjs().valueOf().toString() + Math.floor(Math.random() * 100000);
    const addedToastElement = cloneElement<ComponentProps<typeof Toast>>(element, {
      key: id,
      onOpenSet: (open) => {
        if (!open) {
          setTimeout(() => {
            setToastElements((toasts) => toasts.filter((toast) => toast !== addedToastElement));
          }, 100);
        }
      }
    });
    setToastElements((toastElements) => [...toastElements, addedToastElement]);
  }, [setToastElements]);
  return dispatchToast;
};