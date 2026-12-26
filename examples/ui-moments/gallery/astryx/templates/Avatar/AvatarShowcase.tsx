// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Avatar, AvatarStatusDot} from '@astryxdesign/core/Avatar';
import {Stack} from '@astryxdesign/core/Layout';

export default function AvatarShowcase() {
  return (
    <Stack direction="horizontal" gap={4} vAlign="center" wrap="wrap">
      <Avatar
        src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20fill%3D%22%23dcd9ec%22%2F%3E%3Ctext%20x%3D%2232%22%20y%3D%2239%22%20text-anchor%3D%22middle%22%20fill%3D%22%2330264d%22%20font-family%3D%22system-ui%2Csans-serif%22%20font-size%3D%2222%22%3EAT%3C%2Ftext%3E%3C%2Fsvg%3E"
        name="Ana Thomas"
        size="xl"
        status={<AvatarStatusDot variant="success" label="Online" />}
      />
      <Avatar
        src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20fill%3D%22%23dcd9ec%22%2F%3E%3Ctext%20x%3D%2232%22%20y%3D%2239%22%20text-anchor%3D%22middle%22%20fill%3D%22%2330264d%22%20font-family%3D%22system-ui%2Csans-serif%22%20font-size%3D%2222%22%3EDY%3C%2Ftext%3E%3C%2Fsvg%3E"
        name="Drew Young"
        size="xl"
      />
      <Avatar
        src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20fill%3D%22%23dcd9ec%22%2F%3E%3Ctext%20x%3D%2232%22%20y%3D%2239%22%20text-anchor%3D%22middle%22%20fill%3D%22%2330264d%22%20font-family%3D%22system-ui%2Csans-serif%22%20font-size%3D%2222%22%3EJS%3C%2Ftext%3E%3C%2Fsvg%3E"
        name="Jihoo Song"
        size="xl"
      />
      <Avatar
        src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20fill%3D%22%23dcd9ec%22%2F%3E%3Ctext%20x%3D%2232%22%20y%3D%2239%22%20text-anchor%3D%22middle%22%20fill%3D%22%2330264d%22%20font-family%3D%22system-ui%2Csans-serif%22%20font-size%3D%2222%22%3ENT%3C%2Ftext%3E%3C%2Fsvg%3E"
        name="Nam Tran"
        size="xl"
        status={<AvatarStatusDot variant="error" label="Busy" />}
      />
    </Stack>
  );
}
