import { Stack, useLocalSearchParams } from "expo-router";
import { fbs } from "fbtee";
import React from "react";

import {
  UserProfile,
  useUserProfile,
} from "yep/screens/ProfileScreen/UserProfile";
import { fakeHandle } from "yep/screenshotMode";

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = Number(id);
  const profile = useUserProfile(
    Number.isInteger(userId) && userId > 0 ? userId : undefined,
  );
  const name = fakeHandle(profile.data?.User?.name);

  return (
    <>
      <Stack.Title>
        {name ?? String(fbs("Profile", "User profile title"))}
      </Stack.Title>
      <UserProfile profile={profile} />
    </>
  );
}
