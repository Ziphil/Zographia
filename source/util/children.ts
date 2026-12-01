//

import {Children, Fragment, ReactElement, ReactNode, cloneElement, isValidElement} from "react";


export const createChildren = (element: ReactElement<{children?: ReactNode}>): Array<ReactNode> => {
  if (element.type === Fragment) {
    const elements = Children.map(element.props.children, (element, index) => {
      if (isValidElement(element)) {
        return cloneElement(element, {key: index});
      } else {
        return element;
      }
    });
    return elements ?? [];
  } else {
    throw new Error();
  }
};