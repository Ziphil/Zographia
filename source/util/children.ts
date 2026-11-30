import {Children, Fragment, ReactElement, cloneElement, isValidElement} from "react";


export const createChildren = (element: ReactElement): Array<ReactElement> => {
  if (element.type === Fragment) {
    const elements = Children.map(element.props.children, (element, index) => {
      if (isValidElement(element)) {
        return cloneElement(element, {key: index});
      } else {
        return element;
      }
    });
    return elements;
  } else {
    throw new Error();
  }
};