import React, { forwardRef, useContext } from 'react';
import { NestedClose } from './comps/NestedClose';
import { NestedOpen } from './comps/NestedOpen';
import { KeyValues } from './comps/KeyValues';
import { useIdCompat } from './comps/useIdCompat';
import { useStore } from './store';
import { useShowToolsDispatch } from './store/ShowTools';
import { Ancestors } from './utils/circular';

export interface ContainerProps<T extends object> extends React.HTMLAttributes<HTMLDivElement> {
  keyName?: string | number;
  keyid?: string;
  parentValue?: T;
  level?: number;
  value?: T;
  initialValue?: T;
  /** Index of the parent `keyName` */
  keys?: (string | number)[];
}
export const Container = forwardRef(<T extends object>(props: ContainerProps<T>, ref: React.Ref<HTMLDivElement>) => {
  const {
    className = '',
    children,
    parentValue,
    keyid,
    level = 1,
    value,
    initialValue,
    keys,
    keyName,
    ...elmProps
  } = props;
  const dispatch = useShowToolsDispatch();
  const ancestors = useContext(Ancestors);
  const subkeyid = useIdCompat();
  const hidden = useStore().hideRoot && !keys?.length;
  const nodeProps = { expandKey: subkeyid, value, level: hidden ? 0 : level, keys, parentValue, keyName };
  const defaultClassNames = [className, 'w-rjv-inner'].filter(Boolean).join(' ');
  const reset: React.HTMLAttributes<HTMLDivElement> = {
    onMouseEnter: (evn) => {
      elmProps.onMouseEnter?.(evn);
      dispatch({ [subkeyid]: true });
    },
    onMouseLeave: (evn) => {
      elmProps.onMouseLeave?.(evn);
      dispatch({ [subkeyid]: false });
    },
  };
  return (
    <div className={defaultClassNames} ref={ref} {...elmProps} {...reset}>
      {!hidden && <NestedOpen {...nodeProps} initialValue={initialValue} />}
      <Ancestors.Provider value={[...ancestors, initialValue ?? value]}>
        <KeyValues {...nodeProps} />
      </Ancestors.Provider>
      {!hidden && <NestedClose {...nodeProps} />}
    </div>
  );
});

Container.displayName = 'JVR.Container';
