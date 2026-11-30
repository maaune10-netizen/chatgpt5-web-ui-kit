import { useState } from 'react';
import { Button, Row } from './ui';

export default function ArchivedChats() {
  const [retrying, setRetrying] = useState(false);
  return (
    <Row
      title={retrying ? 'Retrying…' : 'Couldn’t load cloud chats'}
      right={<Button onClick={() => { setRetrying(true); setTimeout(() => setRetrying(false), 900); }}>{retrying ? 'Retrying…' : 'Retry'}</Button>}
    />
  );
}
