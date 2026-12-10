/* eslint-disable react/jsx-closing-tag-location */

import {faAngleDown} from "@fortawesome/sharp-regular-svg-icons";
import {Meta as RawMeta, StoryObj as RawStory} from "@storybook/react-webpack5";
import {Button, ControlGroup, GeneralIcon, IconButton, Input, Menu, MenuItem} from "/source/component";
import {createChildren} from "/source/util/children";


type Meta = RawMeta<typeof ControlGroup>;
type Story = RawStory<typeof ControlGroup>;

export default {
  title: "Atom/ControlGroup",
  component: ControlGroup
} as Meta;

const template = {
} as Story;

export const two = {
  ...template,
  name: "2 つ",
  args: {
    children: createChildren(<>
      <Input/>
      <Button>ボタン</Button>
    </>)
  }
} as Story;
export const three = {
  ...template,
  name: "3 つ",
  args: {
    children: createChildren(<>
      <Input/>
      <Button variant="light">ボタン 1</Button>
      <Button>ボタン 2</Button>
    </>)
  }
} as Story;
export const withMenu = {
  ...template,
  name: "メニュー付き",
  args: {
    children: createChildren(<>
      <Button variant="light">ボタン</Button>
      <Menu placement="bottom-end" trigger={(
        <IconButton variant="light" label="メニュー">
          <GeneralIcon icon={faAngleDown}/>
        </IconButton>
      )}
      >
        <MenuItem>項目 1</MenuItem>
        <MenuItem>項目 2</MenuItem>
      </Menu>
    </>)
  }
} as Story;
