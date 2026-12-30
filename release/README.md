# Release checklist

- [ ] npm test passes
- [ ] Portrait and landscape playtest on physical Android/iOS
- [ ] Verify old progress, payouts and garage upgrades
- [ ] Test 2, 3, 4 players, fifth-player rejection, refresh and rematch
- [ ] Check build size, first load, frame rate and network latency
- [ ] Keep production rollback version and preserve protocol compatibility
- [ ] For native: create platform project, configure app identifiers and signing outside source control, prepare icon/screenshots/privacy/store metadata, test signed builds and submit

No Android or iOS project is created in this foundation-only change. Web runtime and public V4 release remain unchanged until a deployment is explicitly performed.
