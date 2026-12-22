import AccountPanel from '@/components/account-panel';
import Screen from '@/components/screen';
import Subnav from '@/components/subnav';

export default function AccountScreen() {
  return (
    <Screen>
      <Subnav title="Cuenta" />
      <AccountPanel />
    </Screen>
  );
}
