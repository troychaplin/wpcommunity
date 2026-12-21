"use client";

// The "Put it on the map" form. It holds its values but sends them nowhere yet: a static site
// needs a form service or a Spacefast function to receive them.
import { AddGroupForm, type AddGroupFormProps, type AddGroupValues } from "@troychaplin/community-ui";
import { useState } from "react";

type AddGroupSectionProps = Pick<
  AddGroupFormProps,
  "eyebrow" | "title" | "description" | "note" | "submitLabel" | "provinces"
>;

const empty: AddGroupValues = {
  groupName: "",
  groupUrl: "",
  city: "",
  province: "on",
  name: "",
  email: "",
  message: "",
};

export function AddGroupSection(props: AddGroupSectionProps) {
  const [values, setValues] = useState(empty);

  return (
    <AddGroupForm
      {...props}
      values={values}
      onChange={(field, value) => setValues((current) => ({ ...current, [field]: value }))}
      onSubmit={() => {
        // TODO: send the values somewhere once there's a destination for submissions.
      }}
    />
  );
}
