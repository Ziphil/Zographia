/* eslint-disable react/jsx-closing-tag-location, react-hooks/rules-of-hooks */

import {Meta as RawMeta, StoryObj as RawStory} from "@storybook/react-webpack5";
import {useState} from "react";
import {useForm} from "react-hook-form";
import {action} from "storybook/actions";
import {Button, Checkbox} from "/source/component";


type Meta = RawMeta<typeof Checkbox>;
type Story = RawStory<typeof Checkbox>;

export default {
  title: "Atom/Checkbox",
  component: Checkbox
} as Meta;

const template = {
} as Story;

export const unchecked = {
  ...template,
  name: "チェックなし",
  args: {
    checked: false
  }
} as Story;
export const checked = {
  ...template,
  name: "チェックあり",
  args: {
    checked: true
  }
} as Story;
export const indeterminate = {
  ...template,
  name: "不定",
  args: {
    checked: "indeterminate"
  }
} as Story;
export const errorUnchecked = {
  ...template,
  name: "エラー＋チェックなし",
  args: {
    checked: false,
    error: true
  }
} as Story;
export const errorChecked = {
  ...template,
  name: "エラー＋チェックあり",
  args: {
    checked: true,
    error: true
  }
} as Story;
export const errorIndeterminate = {
  ...template,
  name: "エラー＋不定",
  args: {
    checked: "indeterminate",
    error: true
  }
} as Story;

export const testUncontrolled: Story = {
  ...template,
  name: "[テスト] 非制御",
  render: () => {
    return (
      <Checkbox checked={undefined} onSet={undefined}/>
    );
  }
};
export const testControlled: Story = {
  ...template,
  name: "[テスト] 制御",
  render: () => {
    const [checked, setChecked] = useState(false);
    return (
      <Checkbox checked={checked} onSet={setChecked}/>
    );
  }
};
export const testHook: Story = {
  ...template,
  name: "[テスト] Hook Form",
  render: () => {
    const {register, handleSubmit} = useForm({defaultValues: {value: true}});
    return (
      <form>
        <Checkbox {...register("value")}/>
        <Button type="submit" scheme="gray" variant="light" onClick={handleSubmit(action("onSubmit"))}>送信</Button>
      </form>
    );
  }
};