### Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [9.112.0](https://github.com/opengovsg/formsg/compare/v9.111.0...v9.112.0) (2026-12-30)


### Features

* **i18n:** extract text from Address, Attachment, Image and phone number inputs (#10976) ([#10976](https://github.com/opengovsg/formsg/commit/ab3009108e44a631289ec629356afe8d77b06b29))
* **i18n:** extract text from email and mobile verification (#10975) ([#10975](https://github.com/opengovsg/formsg/commit/89faeb95132bf5c46289dbaba9a1277f48b36f86))
* **i18n:** extract text from FeatureBanner (#10973) ([#10973](https://github.com/opengovsg/formsg/commit/773a4ce9956c78da4e33eb9fefe2314b04a19717))
* **i18n:** extract text from Radio, Checkbox, Yes/No and Rating fields (#10978) ([#10978](https://github.com/opengovsg/formsg/commit/1f967111b3e1534f343e813c7bdd3e445a6527fd))
* **i18n:** extract text from Signature and Children fields (#10977) ([#10977](https://github.com/opengovsg/formsg/commit/8665b83418e0c71296d56d805f292672b7358281))
* **i18n:** extract text from the Cloudflare security check (#10974) ([#10974](https://github.com/opengovsg/formsg/commit/25ad7165715027be001ecbeb9f932765bd749168))
* **submission:** throttle failed requests on public submission routes (#10995) ([#10995](https://github.com/opengovsg/formsg/commit/ad988c67da937d629300e76a58df3e51cd405344))


### CI

* skip automatic Render previews for PRs without app changes (#10987) ([#10987](https://github.com/opengovsg/formsg/commit/7991512160a159e0a634a1de6150e1acc1167046))


### Tests

* **backend:** check submission and mail output at delivery boundaries (#11002) ([#11002](https://github.com/opengovsg/formsg/commit/c3e5d0d449ddcf7229f1d9eef89977e4506a143b))
* **backend:** prune duplicate form and field validation cases (#11001) ([#11001](https://github.com/opengovsg/formsg/commit/4bad5f3280589d55ba68b18d1079e06b4d1f2885))
* **backend:** verify Helmet headers on real Express responses (#11003) ([#11003](https://github.com/opengovsg/formsg/commit/2c62f31320fc454a43373d34e096e1eee1575185))
* **frontend:** prune repeated form creation and workflow cases (#11005) ([#11005](https://github.com/opengovsg/formsg/commit/27defda3b86e7417b05e5c752733877a7866e315))
* **frontend:** verify CSV output and response controls through public behavior (#11004) ([#11004](https://github.com/opengovsg/formsg/commit/4d1f59a3e88ee2f2d19fa2da0e89dc2bd868cac3))
* **shared:** check response value rules once per input shape (#10998) ([#10998](https://github.com/opengovsg/formsg/commit/58fc3df1b6007a32166365fa812dcba358243d09))
* **spcp:** exercise shared OIDC behavior once across login providers (#11000) ([#11000](https://github.com/opengovsg/formsg/commit/2b3d15237d726ea0bfc85058c06231ab30888358))

## [9.111.0](https://github.com/opengovsg/formsg/compare/v9.110.0...v9.111.0) (2026-12-29)


### Features

* **download:** make it clearer how downloaded files are named (#10984) ([#10984](https://github.com/opengovsg/formsg/commit/4bbae008e18d12d6d324fec6c17dd60a2f0715f0))
* **i18n:** add defaults to NavigationPrompt (#10951) ([#10951](https://github.com/opengovsg/formsg/commit/41cec681e4c3a0929555d68c446f7ecba842e6a0))
* **i18n:** extract from Rating and Table, replacing simplur (#10939) ([#10939](https://github.com/opengovsg/formsg/commit/73e59a0d713321345821482eb8965bdb8f56d8de))
* **i18n:** extract text from shared validation errors (#10950) ([#10950](https://github.com/opengovsg/formsg/commit/8e28f3da14a305437b27ce431c4b4854e9081318))
* **i18n:** extract text from the Required toggle in field editors (#10945) ([#10945](https://github.com/opengovsg/formsg/commit/b63a27c82812b9e2598ad884c93f61c7973961f8))


### Dependencies

* **deps:** upgrade ws for GHSA-25qv-j4h4-x525 (#10938) ([#10938](https://github.com/opengovsg/formsg/commit/5668910fa24cfbd1b4f05ad3633512b100ba2843))


### Refactors

* **i18n/misc:** translate remaining backend errors (#10946) ([#10946](https://github.com/opengovsg/formsg/commit/7ebc915e10b8690f0a3e0e49189f6c1a4f5f5e5f))

## [9.110.0](https://github.com/opengovsg/formsg/compare/v9.109.0...v9.110.0) (2026-12-23)


### Features

* **attachment:** mark file type and multiple attachment toggles as beta (#10924) ([#10924](https://github.com/opengovsg/formsg/commit/5aa5af28db01dedaffe053e4c22f58a6c7f7129d))
* **builder:** keep drawer save buttons in view while scrolling (#10923) ([#10923](https://github.com/opengovsg/formsg/commit/410b1d20473bf47b5802e44f8912bd4852f0aa26))
* **i18n:** extract text from BillCharges, replacing simplur (#10929) ([#10929](https://github.com/opengovsg/formsg/commit/166813d2a7d4f0a4fc3647da8fa9eaa5831a3317))
* **i18n:** extract text from form preview and template providers (#10930) ([#10930](https://github.com/opengovsg/formsg/commit/98807a486e27cfd2ce009830c594630d59f27d66))
* **i18n:** extract text from MagicFormBuilder component (#10931) ([#10931](https://github.com/opengovsg/formsg/commit/272b06e1d02b90a77d6f78721913149264268545))
* **i18n:** extract text from response download button and completion screen, replacing simplur (#10937) ([#10937](https://github.com/opengovsg/formsg/commit/0777448d56bc94e9b105f6f3da3d1fae7895a91a))
* **i18n:** extract text from some Templates components & fields (#10935) ([#10935](https://github.com/opengovsg/formsg/commit/77b4594c3da8375318a85592ea9873a7cb027598))


### Bug Fixes

* **attachments:** focus the file types picker when none are picked (#10926) ([#10926](https://github.com/opengovsg/formsg/commit/7473aad3619d337cfedac53d705cfb0990a0c052))
* **auth:** stop mixed-case public api paths from crashing on express-session (#10934) ([#10934](https://github.com/opengovsg/formsg/commit/b12a6b7ee85985216ff0db8ddc494b70cb27000b))


### Chores

* retire the stg-alt2 and stg-alt3 deploy targets (#10936) ([#10936](https://github.com/opengovsg/formsg/commit/edaba7652d30aca1e86df91f9b50eb120b76947f))

## [9.109.0](https://github.com/opengovsg/formsg/compare/v9.108.0...v9.109.0) (2026-12-23)


### Features

* **attachment:** block multiple attachments on forms connected to Plumber and other platforms (#10928) ([#10928](https://github.com/opengovsg/formsg/commit/07f1261dc4673217ca7593acdf0d716c90d0d5a4))


### Bug Fixes

* **attachments:** reject photos whose EXIF can't be read (#10899) ([#10899](https://github.com/opengovsg/formsg/commit/eb23f4a0581c72477af38fcb543242adbd1a1a94))
* **attachments:** wait for file processing before submit, save draft or pay (#10875) ([#10875](https://github.com/opengovsg/formsg/commit/f124faa3f42acfdff38c80c613f055acce6db7de))


### Tests

* fix flaky backend tests and revive the virus scanner suite (#10925) ([#10925](https://github.com/opengovsg/formsg/commit/616884b09b9b0be4f347bd8781c653bf9adde0c7))


### Builds

* upgrade to TypeScript 7.1 (#10920) ([#10920](https://github.com/opengovsg/formsg/commit/47b7fd32a29a577d388d372bd843a7a7b8810d67))

## [9.108.0](https://github.com/opengovsg/formsg/compare/v9.107.0...v9.108.0) (2026-12-22)


### Features

* **i18n:** extract text from PreviewFormBanner, mutations (#10911) ([#10911](https://github.com/opengovsg/formsg/commit/448786d8b84e06387b6fa580fba95cb57836c5e6))
* **i18n:** missing translation in some files (#10914) ([#10914](https://github.com/opengovsg/formsg/commit/6b939980ff85bcd0b76b664305cc055b04763ecf))


### Bug Fixes

* **admin-form:** refuse ARCHIVED status through the settings endpoint (#10901) ([#10901](https://github.com/opengovsg/formsg/commit/b3250545539f520897d12eb0eb5da0a6e9609e73))
* **attachment:** draw an unbroken underline under "Choose file(s)" (#10912) ([#10912](https://github.com/opengovsg/formsg/commit/dce5b0be20c45ac4335485fbb957e9fcec65743a))
* **attachments:** bound zip inspection per request (#10908) ([#10908](https://github.com/opengovsg/formsg/commit/1453be5c478efbe1df0b293727b010204ea0edd2))
* **attachments:** show an error when image compression fails (#10890) ([#10890](https://github.com/opengovsg/formsg/commit/7b0a112428ae2e42010f915b52ec828ff1aeef7a))
* **auth:** enforce the sgID profile expiry when selecting a profile (#10900) ([#10900](https://github.com/opengovsg/formsg/commit/590f70ff0e9cb0f92ff2559328c64b17ef4ebcbf))
* **auth:** stop minting admin session cookies for API key requests (#10906) ([#10906](https://github.com/opengovsg/formsg/commit/c4ac47a85cb38c17139134210d20706500f3638c))
* **express:** forward rejections from thenable handler results (#10902) ([#10902](https://github.com/opengovsg/formsg/commit/a5e7f6de84431781514793f3f8fdef38f3d16dab))
* **logging:** redact mrf key, token and step token from logs and APM (#10905) ([#10905](https://github.com/opengovsg/formsg/commit/0cc0f58636fff922176ebfbc48a11c32a7e57b22))
* **mrf:** return 400 when an answer has the wrong field type for logic (#10910) ([#10910](https://github.com/opengovsg/formsg/commit/10e5fc58f4a306ff20e0342c3c22f66313bfe9a8))
* **sdk:** bound adaptV3ToV4 work per call and gate the V3 MRF shim (#10904) ([#10904](https://github.com/opengovsg/formsg/commit/bfb2264cac8f9a09557999e8699a2f3126051bd1))
* **submission:** bound pre-auth virus scans per submission request (#10909) ([#10909](https://github.com/opengovsg/formsg/commit/1452bafea2ac43e51e4344fdc16ff466ab39ff22))


### CI

* deploy releases by image digest instead of mutable GHCR tags (#10903) ([#10903](https://github.com/opengovsg/formsg/commit/47b6c302f69d8af38ccea22b931cfae8e729f2c3))
* shorten merge queue runs (#10913) ([#10913](https://github.com/opengovsg/formsg/commit/d59df9aebde45f6367a2365925ab096ab682cc1b))

## [9.107.0](https://github.com/opengovsg/formsg/compare/v9.106.1...v9.107.0) (2026-12-22)


### Features

* **attachment:** offer every size from 1 to 20 MB (#10891) ([#10891](https://github.com/opengovsg/formsg/commit/61143272ae614b98839b7a885bebf90cc157386a))
* **attachment:** put file type categories in two columns (#10895) ([#10895](https://github.com/opengovsg/formsg/commit/ef8ab359612be06f5f01a36248920f0bcafb25ec))
* **attachment:** say file(s) on fields that take several files (#10894) ([#10894](https://github.com/opengovsg/formsg/commit/c464c992bac55405a10243a9527f1060a273b8ea))
* **i18n:** extract remaining text from results page (#10885) ([#10885](https://github.com/opengovsg/formsg/commit/0324d8eafc2109d546086497fe37f5f49b435135))
* **i18n:** extract text from AuthSettingsSection (#10892) ([#10892](https://github.com/opengovsg/formsg/commit/c2861d23e98131717aa27abe29b982088127168b))
* **i18n:** extract text from design drawers (#10898) ([#10898](https://github.com/opengovsg/formsg/commit/919f2c33ed1ac43e4abccc16cd7ba18b4068fbbc))
* **i18n:** extract text from Dropdown component (#10889) ([#10889](https://github.com/opengovsg/formsg/commit/0b86eef8664d9f380c3474e9a9fa83a6ab8c564a))
* **i18n:** extract text from workflow section (#10887) ([#10887](https://github.com/opengovsg/formsg/commit/2d2130e83d257bd99db8759ed3d020e011bb3f22))


### Bug Fixes

* **calendar:** keep every month six weeks tall (#10886) ([#10886](https://github.com/opengovsg/formsg/commit/06b7496cf55cdde59307f480ab4fadbd04c0f632))
* **calendar:** keep focus when arrow keys cross into another month (#10888) ([#10888](https://github.com/opengovsg/formsg/commit/77e7f64edfe49630d55257288842157e46cd13e1))
* **EditShortText:** remove divider between pre-fill toggles (#10883) ([#10883](https://github.com/opengovsg/formsg/commit/4cdd1bb19d3b7ff5892fbf09be3f16eefa3c5c1e))
* **EditTable:** match row settings spacing to other fields (#10884) ([#10884](https://github.com/opengovsg/formsg/commit/7372aef3e5772fbee554232b60da00b3a09467e0))
* **mrf:** return 400 for malformed answers (#10897) ([#10897](https://github.com/opengovsg/formsg/commit/caf8086484911a669f3f62d7199be048a274b4db))
* **settings:** say who gets each email on the Emails page (#10790) ([#10790](https://github.com/opengovsg/formsg/commit/4f55020eec3922c815c8ed2b26f087830fedb8be))
* **submission:** bind presigned POST grants to the form's attachment fields (#10893) ([#10893](https://github.com/opengovsg/formsg/commit/37fdd3cbd63113920d12614a01933e94dc0b8f66))


### CI

* remove the Codex AI code review (#10881) ([#10881](https://github.com/opengovsg/formsg/commit/e910aa006f1ace28562da87d9a7e596686117df4))

## [9.106.1](https://github.com/opengovsg/formsg/compare/v9.106.0...v9.106.1) (2026-12-22)


### Bug Fixes

* **settings:** stop saving isEmailJsonDisabled false nobody chose (#10879) ([#10879](https://github.com/opengovsg/formsg/commit/09c81f16e1af6cb74d80d652b8ca6e5edd8bfa2b))


### CI

* install only the browser each Playwright project uses (#10869) ([#10869](https://github.com/opengovsg/formsg/commit/46644d5406d1b45230c7fa4b4933ff8ef162c012))


### Tests

* **e2e:** speed up Playwright with parallel tests, API-created forms and direct sessions (#10724) ([#10724](https://github.com/opengovsg/formsg/commit/b99183a31524b97757588235d8c4a7825c96e90e))

## [9.106.0](https://github.com/opengovsg/formsg/compare/v9.105.0...v9.106.0) (2026-12-21)


### Features

* **attachments:** let respondents attach several files to one question (#10597) ([#10597](https://github.com/opengovsg/formsg/commit/f293153eb1b356df12fc32cafb9ae842c77a00f4))
* **attachments:** read multi-file answers in FormSG (#10866) ([#10866](https://github.com/opengovsg/formsg/commit/51eff2d5c4325dad65efcbf542f7b26b32b853b5))
* **attachments:** store and deliver each uploaded file separately (#10809) ([#10809](https://github.com/opengovsg/formsg/commit/d22ca3ee01551b701b9f9450465f9f2cbdcfca08))
* **mrf:** accept files kept from an earlier step without scanning them again (#10807) ([#10807](https://github.com/opengovsg/formsg/commit/572b5752a54ab024e95b67e2797f3509fda90e1c))
* **mrf:** upload and scan only new files on later steps (#10816) ([#10816](https://github.com/opengovsg/formsg/commit/741e2bd88a37f241e2a3f78cee737ece6bd923bc))

## [9.105.0](https://github.com/opengovsg/formsg/compare/v9.104.0...v9.105.0) (2026-12-21)


### Features

* **download:** preview how files are saved in the Download files modal (#10806) ([#10806](https://github.com/opengovsg/formsg/commit/fb8291727d8df89608b2bea973c61c417ed79bb7))
* **responses:** add a row actions menu to the responses table (#10764) ([#10764](https://github.com/opengovsg/formsg/commit/876c2853318263897e7dcfe49fa26907c317a77d))


### Bug Fixes

* **checkbox:** store selections in option order, not click order (#10843) ([#10843](https://github.com/opengovsg/formsg/commit/5918f76aad74667bbe8d1b11d9106e607ce14a88))
* **shared:** skip blank address parts when displaying an address (#10854) ([#10854](https://github.com/opengovsg/formsg/commit/3c725b33a42abc99d5037860afa65834ae474f32))


### Refactors

* **growthbook:** remove `enableMrfWebhooks`, now permanent (#10844) ([#10844](https://github.com/opengovsg/formsg/commit/73b9a16ab9e50d2ead5db4020186b18f97124d49))
* **i18n/auth:** map messages to key (#10864) ([#10864](https://github.com/opengovsg/formsg/commit/2456d38cffbf95bf08735f209b4f13c4b3659d16))

## [9.104.0](https://github.com/opengovsg/formsg/compare/v9.103.3...v9.104.0) (2026-12-21)


### Features

* **workflow:** allow send back for Plumber with a warning, block other webhooks (#10849) ([#10849](https://github.com/opengovsg/formsg/commit/2a72a3b425f8808126996bf647f38c55ea98f513))


### Bug Fixes

* **date-picker:** line up the X with "Select a date" on mobile (#10860) ([#10860](https://github.com/opengovsg/formsg/commit/85cd93d8cacd512ed03b65df8af630b812394b22))
* **fields:** colour Find address, signature Clear and Add another row with the form theme (#10857) ([#10857](https://github.com/opengovsg/formsg/commit/368453965727fa4e46f25838b40059f6eaf5b155))
* **mrf:** lock email field response summary on payment forms (#10841) ([#10841](https://github.com/opengovsg/formsg/commit/b20164a6e6cfd04d55beb93343243cd04fff851e))
* **navbar:** stop clipping the All forms breadcrumb's focus ring (#10856) ([#10856](https://github.com/opengovsg/formsg/commit/339ee44707e4cab4331098d4e4414ace302e57b4))
* **public-form:** don't focus the X when Report an issue opens (#10859) ([#10859](https://github.com/opengovsg/formsg/commit/794593a96657fa35cd67dbf8895cf8267e44591b))
* **public-form:** show the Myinfo error toast only once (#10855) ([#10855](https://github.com/opengovsg/formsg/commit/395ed7d6d03cf7f5d301dfc13ce9d0e5fa1a41c3))
* **results:** keep workflow data visible after every step is deleted (#10766) ([#10766](https://github.com/opengovsg/formsg/commit/1e43e112f008a2672f5110f29daaf7ef0ef57e7b))
* **theme:** draw the menu item focus ring inside the item (#10852) ([#10852](https://github.com/opengovsg/formsg/commit/a272e4236503412d3345de83fdc71ccc36a7f90d))
* **theme:** grey out disabled unselected radios and checkboxes (#10858) ([#10858](https://github.com/opengovsg/formsg/commit/860bf9a7059e0ec77cb30ccd2bea9e822cc6a851))

## [9.103.3](https://github.com/opengovsg/formsg/compare/v9.103.2...v9.103.3) (2026-12-21)


### Bug Fixes

* **mrf:** omit section headers hidden by logic from emails and PDFs (#10861) ([#10861](https://github.com/opengovsg/formsg/commit/c3065f881fb8d25340358a76b8dd12e0a2816347))


### Refactors

* **utils/i18n:** centralize key prefixes (#10850) ([#10850](https://github.com/opengovsg/formsg/commit/486aa5d55fe2d16003409b437fa938b6cd242e0f))

## [9.103.2](https://github.com/opengovsg/formsg/compare/v9.103.1...v9.103.2) (2026-12-18)


### Bug Fixes

* **docker:** install libjpeg-turbo in runtime-base (#10848) ([#10848](https://github.com/opengovsg/formsg/commit/38dc3bb3242dcd3143c1691480dfb7727b07e5c7))

## [9.103.1](https://github.com/opengovsg/formsg/compare/v9.103.0...v9.103.1) (2026-12-17)


### Dependencies

* **deps:** bump .npmrc node to 26.15.1 (#10847) ([#10847](https://github.com/opengovsg/formsg/commit/7e50100b7dbee48ad3c915d829765a77e7b91074))

## [9.103.0](https://github.com/opengovsg/formsg/compare/v9.102.0...v9.103.0) (2026-12-17)


### Features

* **workflow:** hide the guided setup toggle behind mrf-guided-mode (#10837) ([#10837](https://github.com/opengovsg/formsg/commit/0f797396579608a133a1aa2a2d5dad53da099862))


### Bug Fixes

* **mrf:** show section headers in MRF emails and PDFs again (#10835) ([#10835](https://github.com/opengovsg/formsg/commit/cb2da8190fc845aa969a80671f83c90f51920933))


### Dependencies

* **deps:** bump node to 26.15.1 (#10846) ([#10846](https://github.com/opengovsg/formsg/commit/6976381b8644da4d95828a0a0d98dbef3c3b3505))


### Chores

* **mail:** retire standardised-email-template and formid-json flags (#10834) ([#10834](https://github.com/opengovsg/formsg/commit/b09d007eb2fc59afda5413c7969324198bccce65))

## [9.102.0](https://github.com/opengovsg/formsg/compare/v9.101.0...v9.102.0) (2026-12-17)


### Features

* **i18n:** extract text from Calendar, DatePicker and SecretKeyVerificationInput (#10818) ([#10818](https://github.com/opengovsg/formsg/commit/40d3ee0344f2979d13818f2210a7cbe4f4111f7b))
* **login:** clarify which login methods one.gov.sg supports (#10831) ([#10831](https://github.com/opengovsg/formsg/commit/d55cc72621d0c4a300584c000a6f391e91d1ddec))
* add a public key fingerprint to the public form view (#10829) ([#10829](https://github.com/opengovsg/formsg/commit/6624a5fecd165c0db46aae1df7cf66fcbeadcfc4))


### Chores

* **flags:** give one-zip downloads their own flag (#10836) ([#10836](https://github.com/opengovsg/formsg/commit/ebcf7dce955d3cd45c4292172de939406cbcdfdb))


### Refactors

* **i18n/submission:** map msgs to keys (#10830) ([#10830](https://github.com/opengovsg/formsg/commit/a2cfbb7908fe13766b319f310a8041ff6ddd5a78))
* **webhooks:** remove references to email mode (#10833) ([#10833](https://github.com/opengovsg/formsg/commit/ae093398bb747132b4d88b83a078661274fece94))

## [9.101.0](https://github.com/opengovsg/formsg/compare/v9.100.0...v9.101.0) (2026-12-16)


### Features

* **ci:** AI code review on same-repo PRs (#10755) ([#10755](https://github.com/opengovsg/formsg/commit/d40686866990c78e056f5fba33498e2c6d66ec94))


### Bug Fixes

* **attachments:** check .ZIP uploads and show file size against the limit (#10814) ([#10814](https://github.com/opengovsg/formsg/commit/7f88a8942c06826fdf922695e34145982940775a))
* **ci:** load AI review tooling from the default branch (#10821) ([#10821](https://github.com/opengovsg/formsg/commit/c14234b29bd75df56f71fcde4fa04290b54808e1))
* **responses:** space the dash in V2 download names (#10808) ([#10808](https://github.com/opengovsg/formsg/commit/6789c397b7c2dbf945fc0e694194a1098c7e7da0))
* **signature:** accept strokes that cross the edge of the signature pad (#10832) ([#10832](https://github.com/opengovsg/formsg/commit/da6c8f320b943dcace14824f492b2cef46f0cc38))

## [9.100.0](https://github.com/opengovsg/formsg/compare/v9.99.0...v9.100.0) (2026-12-15)


### Features

* **analytics:** measure paired admin survey response rates (#10811) ([#10811](https://github.com/opengovsg/formsg/commit/73f068f1ff08110daaaed5af6eb8b6a596d4693a))
* **feedback:** capture task ease alongside admin satisfaction (#10787) ([#10787](https://github.com/opengovsg/formsg/commit/1c5a20b8c2950ff0b398afa1a5dc6ad1def23537))
* **payments:** apply form-configured card merchant category codes at confirmation (#10616) ([#10616](https://github.com/opengovsg/formsg/commit/3784ee3e7ce0422013dc5539ace8047f592c7c54))
* **responses:** add an All checkbox to the Download menu (#10804) ([#10804](https://github.com/opengovsg/formsg/commit/413dbcfd1f51d6ec00a86f95f8e5737cdc4423b2))


### Bug Fixes

* **copy:** call login "login settings", drop "authentication" (#10803) ([#10803](https://github.com/opengovsg/formsg/commit/f87e16eb3adfae7c423c55ce46cf52dc65993f76))


### Refactors

* **backend:** migrate err, success messages in admin, public (#10792) ([#10792](https://github.com/opengovsg/formsg/commit/ae6fc9dd9bb88a9d031eccaa794ac1cd79bbf8ae))

## [9.99.0](https://github.com/opengovsg/formsg/compare/v9.98.1...v9.99.0) (2026-12-14)


### Features

* **builder:** pick allowed file types from a dropdown (#10788) ([#10788](https://github.com/opengovsg/formsg/commit/1ac7ca823f37c3a715bb838e3df4d14a357a6f71))


### Bug Fixes

* **mrf:** omit submitterId from webhook payloads (#10805) ([#10805](https://github.com/opengovsg/formsg/commit/db412cba46257521c2ad84fd6be695af473bdcdb))
* **submission:** validate signatures and bound PDF rendering (#10800) ([#10800](https://github.com/opengovsg/formsg/commit/f506235cafceaa38725cfcac716f0d2034bb32e6))

## [9.98.1](https://github.com/opengovsg/formsg/compare/v9.98.0...v9.98.1) (2026-12-14)

## [9.98.0](https://github.com/opengovsg/formsg/compare/v9.97.5...v9.98.0) (2026-12-14)


### Features

* **settings:** show Enable JSON only once completion emails have a recipient (#10791) ([#10791](https://github.com/opengovsg/formsg/commit/edea1faecbb4075ad3efb9fc7cec1a349cdb55b6))
* **workflow:** offer guided setup on the intro behind mrf-guided-mode (#10799) ([#10799](https://github.com/opengovsg/formsg/commit/6adcd98af7d46bb30a4f5fe4339cce848dd1b9c8))


### Bug Fixes

* **mrf:** log field ID and type for V4 validation failures (#10801) ([#10801](https://github.com/opengovsg/formsg/commit/b7e8c5a5907b956f1966a937f19798278b2b16ad))

## [9.97.5](https://github.com/opengovsg/formsg/compare/v9.97.4...v9.97.5) (2026-12-14)


### Bug Fixes

* **mrf:** omit submitterId from public status updates (#10798) ([#10798](https://github.com/opengovsg/formsg/commit/550942c2f4436f5b1f9b87fc1e573562cf9a18b5))

## [9.97.4](https://github.com/opengovsg/formsg/compare/v9.97.3...v9.97.4) (2026-12-14)


### Tests

* **attachments:** speed up the 20 MB nested ZIP test (#10797) ([#10797](https://github.com/opengovsg/formsg/commit/652ad0031f36d69c68303699df9e25b0ff137799))


### Dependencies

* **deps:** upgrade ws to 8.23.2 for GHSA-w7p6-25gg-jppr (#10796) ([#10796](https://github.com/opengovsg/formsg/commit/16d4f61b5c2a312c4037c1e0f557bb9c7db098a4))

## [9.97.3](https://github.com/opengovsg/formsg/compare/v9.97.2...v9.97.3) (2026-12-14)


### Bug Fixes

* **frontend:** upgrade PapaParse to 5.7.1 for CVE-2026-127056 (#10795) ([#10795](https://github.com/opengovsg/formsg/commit/14afdad9fb950f461735b3f8ea0142660444724c))
* **payments:** acknowledge Stripe test events on live endpoints (#10789) ([#10789](https://github.com/opengovsg/formsg/commit/04c4f07b1e8f4e867d64e2ff199d056506c3bc94))


### Tests

* **frontend:** wait for ResponsesTab results before Storybook capture (#10794) ([#10794](https://github.com/opengovsg/formsg/commit/1d755d39c336b391624dcf189b0c3f31985bafe9))


### Dependencies

* **deps:** upgrade canvas to 3.2.5 to patch GIF decoder (#10793) ([#10793](https://github.com/opengovsg/formsg/commit/567e6c5cd4d4921c15be685db3a841259912c3ff))

## [9.97.2](https://github.com/opengovsg/formsg/compare/v9.97.1...v9.97.2) (2026-12-14)

## [9.97.1](https://github.com/opengovsg/formsg/compare/v9.97.0...v9.97.1) (2026-12-11)


### Bug Fixes

* **attachments:** limit nested zips to 70MB unzipped (#10785) ([#10785](https://github.com/opengovsg/formsg/commit/407ef2f431d7ca3dc00986d914364d001aae437b))
* derive client ip from X-Forwarded-For with a fixed trust proxy hop count (#10784) ([#10784](https://github.com/opengovsg/formsg/commit/a3d9d55fa2f582dec8c0a8dba67ceab593ee906a))

## [9.97.0](https://github.com/opengovsg/formsg/compare/v9.96.3...v9.97.0) (2026-12-11)


### Features

* **i18n:** extract text from AdminForbiddenErrorPage (#10758) ([#10758](https://github.com/opengovsg/formsg/commit/365ca56a5958d179df7e53bfcdcfe3c6cd5b2577))
* **preview:** name the emails in preview menus by type and question number (6/7) (#10780) ([#10780](https://github.com/opengovsg/formsg/commit/0889ba1a7d6e2ec30ba016786d4cc77b21f31f2c))
* **settings:** call confirmation emails acknowledgement emails (5/7) (#10779) ([#10779](https://github.com/opengovsg/formsg/commit/0f8fd7e3172abc2b0847f99e957d2df74e0e38d7))
* **settings:** email preview follows the email being edited (4/7) (#10775) ([#10775](https://github.com/opengovsg/formsg/commit/f965fddcca4be5308b0ff13a61cddb57b4146f6b))
* **settings:** full-height email preview beside the settings (2/7) (#10774) ([#10774](https://github.com/opengovsg/formsg/commit/abc09d59c8d43b5764e165d034ba182be0a7c475))
* **settings:** give the Plumber card its own section on Integrations (#10760) ([#10760](https://github.com/opengovsg/formsg/commit/7bff8bb3ebf4d7fcf1af9d622d4be73d273f4985))
* **settings:** let admins change email recipients on open forms (#10769) ([#10769](https://github.com/opengovsg/formsg/commit/d82ff5340c53164f4f4bc9c1187b2dc7b5bb9286))
* **settings:** let completion emails go to several Email fields (7/7) (#10777) ([#10777](https://github.com/opengovsg/formsg/commit/d5825d905aeae3c89fc7be12e391f3fa2c6560ca))
* **settings:** move the JSON toggle from Integrations to Emails (#10761) ([#10761](https://github.com/opengovsg/formsg/commit/9a564608660c56d2a9632237363e593f4bc49920))
* **settings:** show the response PDF as an attachment in the email preview (3/7) (#10778) ([#10778](https://github.com/opengovsg/formsg/commit/79bae563356cc3ac138a4c2154dacda70f5ac2e0))
* **webhook:** include fieldType in V4 webhook formFields (#10740) ([#10740](https://github.com/opengovsg/formsg/commit/52dae63515218a05e61e1549f26a8f624dda7a34))
* **workflow:** show admin remarks in stop, reminder, and reassign emails (#10781) ([#10781](https://github.com/opengovsg/formsg/commit/498b81f6d67f8eb4de7e7b08c0b9665c3ffbb0d8))


### Bug Fixes

* **responses:** say Send back is currently unavailable with Plumber (#10772) ([#10772](https://github.com/opengovsg/formsg/commit/d766ae7e075c5d3e0f356e60dd26e4eb1755c9f2))
* **settings:** small email preview fixes (1/7) (#10773) ([#10773](https://github.com/opengovsg/formsg/commit/df643300d7c4caf7f5e00971b67a2f73ac26942d))
* **settings:** tidy the copy on the Singpass settings page (#10759) ([#10759](https://github.com/opengovsg/formsg/commit/6a1a51dd87bd8c4c495d7880c9d1cbfae506d1aa))
* **workflow:** simpler copy for the delete workflow and login switch modals (#10763) ([#10763](https://github.com/opengovsg/formsg/commit/debc9c4b6a41830ca3b5132a9f4d80e3895f2e08))

## [9.96.3](https://github.com/opengovsg/formsg/compare/v9.96.2...v9.96.3) (2026-12-10)


### Bug Fixes

* lock prefilled short answers after Singpass login (#10770) ([#10770](https://github.com/opengovsg/formsg/commit/e5ef3ddd90e242b06de2eaf4ee5be0c7d2d0d8a9))

## [9.96.2](https://github.com/opengovsg/formsg/compare/v9.96.1...v9.96.2) (2026-12-10)


### Bug Fixes

* **responses:** cap response folder names at 100 UTF-8 bytes (#10765) ([#10765](https://github.com/opengovsg/formsg/commit/e5d61ddc94be10fb4d1a98aed9db0ae758eea57c))

## [9.96.1](https://github.com/opengovsg/formsg/compare/v9.96.0...v9.96.1) (2026-12-09)


### Reverts

* "feat: show Myinfo sources on respondent forms and in preview (#10706)" (#10756) ([#10706](https://github.com/opengovsg/formsg/commit/a1e536793c20d3fd492cfb0e33c67227b11b5cfe))

## [9.96.0](https://github.com/opengovsg/formsg/compare/v9.95.0...v9.96.0) (2026-12-09)


### Features

* **responses:** name each response folder by a chosen answer (#10686) ([#10686](https://github.com/opengovsg/formsg/commit/f40e5a42df42985d44f73f8f5f02cb640d126a0e))
* centralise email settings and add a shared preview (#10719) ([#10719](https://github.com/opengovsg/formsg/commit/9559a2e5023ffacd6a625c2a6dc89ac9336365b3))
* guide admins from fields to workflow login setup (#10697) ([#10697](https://github.com/opengovsg/formsg/commit/f5e74de42541adbdb80222350cfed1278f982ac2))


### Bug Fixes

* **synthetics:** locate form status banner by test id (#10754) ([#10754](https://github.com/opengovsg/formsg/commit/5ef67dc423d16c6fee6b6d02b37630e0d3129cf1))

## [9.95.0](https://github.com/opengovsg/formsg/compare/v9.94.0...v9.95.0) (2026-12-09)


### Features

* **results:** disable sort above 1,000 responses (#10741) ([#10741](https://github.com/opengovsg/formsg/commit/6e8e19f646e59179c15fa32e5aa7ee7dade9cef1))
* **results:** load the table in chunks and scan filters above 1,000 responses (#10747) ([#10747](https://github.com/opengovsg/formsg/commit/3862be6345fde24ca2dd26823668fc6b0df4dd57))
* **workflow:** turn guided setup off and offer one Create workflow button (#10749) ([#10749](https://github.com/opengovsg/formsg/commit/ba4f71bf28ecebdf38b97340c893cc8f802e2c61))
* open and close forms from Share (#10730) ([#10730](https://github.com/opengovsg/formsg/commit/b1395d84c1a37c5e498ddac3258417b569f02118))
* show Myinfo sources on respondent forms and in preview (#10706) ([#10706](https://github.com/opengovsg/formsg/commit/4c174e383ddde7043ca51fcedb13f04fcdb0edb7))


### Bug Fixes

* **payments:** target payment flags by form and admin (#10731) ([#10731](https://github.com/opengovsg/formsg/commit/2eb745da27725071be38c3ee33c86be3061bbaa5))


### Performance

* **charts:** stop re-aggregating and re-decrypting on every visit (#10742) ([#10742](https://github.com/opengovsg/formsg/commit/c391ff1c88ba7c0e31b13ab65bf955abf3d83126))
* **results:** compute table cells once per response (#10743) ([#10743](https://github.com/opengovsg/formsg/commit/a1a928fe1a68b7cdc25b7ba69e958a8cc5b39796))


### Refactors

* **admin-form:** map backend errors to i18n message keys (#10735) ([#10735](https://github.com/opengovsg/formsg/commit/8fd4cba91f5ec798ea82c352b531b2268c7f8771))

## [9.94.0](https://github.com/opengovsg/formsg/compare/v9.93.0...v9.94.0) (2026-12-08)


### Features

* **workflow:** disable send back for forms with a Plumber webhook (#10739) ([#10739](https://github.com/opengovsg/formsg/commit/e66a27fdf7e36efc47ae9d58ea6ca3695180948d))
* **workflow:** remarks on stop, remind and reassign (#10737) ([#10737](https://github.com/opengovsg/formsg/commit/d973906cdce33f6044453b2fc34da3de590c6f48))


### Bug Fixes

* **frontend:** show Chinese as 华文 and fix focus ring in language picker (#10733) ([#10733](https://github.com/opengovsg/formsg/commit/f6449176b02d6676e25e3ac22b1af0905e04080b))
* **workflow:** encrypt send back remarks (#10736) ([#10736](https://github.com/opengovsg/formsg/commit/2797c01505c65d9d040201d8a0ff30a2c4ebb7ea))

## [9.93.0](https://github.com/opengovsg/formsg/compare/v9.92.0...v9.93.0) (2026-12-08)


### Features

* **responses:** save PDF-only downloads without response folders (#10708) ([#10708](https://github.com/opengovsg/formsg/commit/827f18348e482f4593603ba620114eb62a1382d1))

## [9.92.0](https://github.com/opengovsg/formsg/compare/v9.91.3...v9.92.0) (2026-12-07)


### Features

* **frontend:** remove AI button from empty form placeholder (#10725) ([#10725](https://github.com/opengovsg/formsg/commit/f7f886cf113f840c01157ed651752b936e6fe20a))
* **workflow:** clarify activity labels and identify form admins (#10700) ([#10700](https://github.com/opengovsg/formsg/commit/bf360e0b22ec2a5b2bf06ec9e149847d055aa34e))
* **workflow:** group recipients and remarks under each action (#10699) ([#10699](https://github.com/opengovsg/formsg/commit/aad900431b34448e064f055c27113390a564434c))
* **workflow:** group response status with its tracking link (#10701) ([#10701](https://github.com/opengovsg/formsg/commit/b35654285c41463d899d43f350c28c66823aef68))

## [9.91.3](https://github.com/opengovsg/formsg/compare/v9.91.2...v9.91.3) (2026-12-07)


### Dependencies

* **deps:** bump node to 26.14.0 (#10720) ([#10720](https://github.com/opengovsg/formsg/commit/ae11ed703c45706b01fd394f0efac9a8e0e95f37))

## [9.91.2](https://github.com/opengovsg/formsg/compare/v9.91.1...v9.91.2) (2026-12-07)


### Bug Fixes

* **ci:** only move the -latest base image tags on develop (#10728) ([#10728](https://github.com/opengovsg/formsg/commit/5c7068734b4636862230ffd83b3e5a073f06dcb6))
* **ci:** pin the release image's runtime base to develop's (#10727) ([#10727](https://github.com/opengovsg/formsg/commit/832e576223f986c53e8c7c99ff343ca0412ff218))


### Chores

* retire the mrf-cutover feature flags and the mode selector (#10716) ([#10716](https://github.com/opengovsg/formsg/commit/65fa59b5ecde8e3ec9346dde0bcc599aab851fdd))

## [9.91.1](https://github.com/opengovsg/formsg/compare/v9.91.0...v9.91.1) (2026-12-07)


### Bug Fixes

* **frontend:** open forms in the link, remembered or device language (#10715) ([#10715](https://github.com/opengovsg/formsg/commit/db944656936f2bb41a94c214ec7898f95dfba246))

## [9.91.0](https://github.com/opengovsg/formsg/compare/v9.90.2...v9.91.0) (2026-12-07)


### Features

* **workflow:** gate the step accordions on their own flag (#10707) ([#10707](https://github.com/opengovsg/formsg/commit/3962ab75408ce778c0b2fe99aa69925b0efcaa27))

## [9.90.2](https://github.com/opengovsg/formsg/compare/v9.90.1...v9.90.2) (2026-12-04)


### Dependencies

* **deps:** bump jest to 30 (#10672) ([#10672](https://github.com/opengovsg/formsg/commit/85a1b5753091b61a35a88cb881c849c1c2177717))


### Chores

* **DX:** speed up backend Jest (#10063) ([#10063](https://github.com/opengovsg/formsg/commit/b4f86e17a48ef0e34a2155563b87633eb23c6691))


### Refactors

* **express:** parse request paths with URL instead of url.parse (#10673) ([#10673](https://github.com/opengovsg/formsg/commit/d7ae0dce0f76905e676c21f612defd7af4f27877))

## [9.90.1](https://github.com/opengovsg/formsg/compare/v9.90.0...v9.90.1) (2026-12-04)


### Bug Fixes

* **public-form:** post iframe submitted state for multirespondent forms (#10717) ([#10717](https://github.com/opengovsg/formsg/commit/182b88dbde4d4867d5ddf780ac078ab6d336b70e))

## [9.90.0](https://github.com/opengovsg/formsg/compare/v9.89.0...v9.90.0) (2026-12-03)


### Features

* **backend:** let load tests past the rate limiters with a shared key (#10663) ([#10663](https://github.com/opengovsg/formsg/commit/2d1f21e6fa4798f4319cb94133dd08854ba6cad4))
* **backend:** seed load test fixture forms (#10664) ([#10664](https://github.com/opengovsg/formsg/commit/ce0f8548b88136c59f955fd9f05234e937041f4a))
* **load-tests:** add k6 scenarios for public form paths (#10665) ([#10665](https://github.com/opengovsg/formsg/commit/3dd13e5f21b45728c9ea5b27b48ae54f54e8e0c7))
* **payments:** confirm card payments on the server behind a feature flag (#10615) ([#10615](https://github.com/opengovsg/formsg/commit/f2232c07606ea60cb879b346f7e31d3ffe4846f1))


### CI

* run k6 nightly against UAT (#10666) ([#10666](https://github.com/opengovsg/formsg/commit/bb835bb49942fe129c769b551191e4a4c1ed028c))

## [9.89.0](https://github.com/opengovsg/formsg/compare/v9.88.2...v9.89.0) (2026-12-02)


### Features

* **submission:** log when single submission matches a previous-format id (#10713) ([#10713](https://github.com/opengovsg/formsg/commit/2202d38d1b288223dacbdcb4d6fa436cd33f51b1))


### Bug Fixes

* **submission:** match submitter ids stored in the previous hash format (#10712) ([#10712](https://github.com/opengovsg/formsg/commit/e559b28ea6e9b39db79ebf1217d5bee9606228e7))

## [9.88.2](https://github.com/opengovsg/formsg/compare/v9.88.1...v9.88.2) (2026-12-01)


### Bug Fixes

* **public-form:** load forms when the browser blocks session storage (#10704) ([#10704](https://github.com/opengovsg/formsg/commit/655fcfd933185aa674b45dc7712b4a494f129c24))


### CI

* **release:** post the release thread to #form when a release is cut (#10702) ([#10702](https://github.com/opengovsg/formsg/commit/68c7cb6f19031e32a6dcb74395a0de1046b4c66e))

## [9.88.1](https://github.com/opengovsg/formsg/compare/v9.88.0...v9.88.1) (2026-12-01)


### Bug Fixes

* **mrf:** keep guided steps, typed e-service IDs and one close-form notice (#10692) ([#10692](https://github.com/opengovsg/formsg/commit/402391cce181bdbc9e4970c3154da506b4b8fe8b))

## [9.88.0](https://github.com/opengovsg/formsg/compare/v9.87.0...v9.88.0) (2026-11-30)


### Features

* **login:** simplify the login page to email and one.gov.sg behind ogp-suite-sso (#10639) ([#10639](https://github.com/opengovsg/formsg/commit/89f46906aa18dd01027dc3304819b20021f000f1))


### CI

* **release:** ping #form when production is waiting for approval (#10694) ([#10694](https://github.com/opengovsg/formsg/commit/27b4e93ca316b2a9d32108eea9f86c87b84ace23))


### Chores

* add product tag for Datadog usage attribution (browser logs) (#10659) ([#10659](https://github.com/opengovsg/formsg/commit/463940cff3f50cb2ca226961842e8acb1e3b658f))

## [9.87.0](https://github.com/opengovsg/formsg/compare/v9.86.0...v9.87.0) (2026-11-30)


### Features

* **responses:** show the dashboard toggle only to allowlisted admins (#10690) ([#10690](https://github.com/opengovsg/formsg/commit/b4261dbd0832a9b409c9a93cd3539fd4ca640161))


### Chores

* **flags:** remove the delightful-dashboard flag (#10689) ([#10689](https://github.com/opengovsg/formsg/commit/158765166c076fff51442ac58570dac0953d3e2e))

## [9.86.0](https://github.com/opengovsg/formsg/compare/v9.85.0...v9.86.0) (2026-11-30)


### Features

* **settings:** save step logins as you go and point the field list to login setup (#10682) ([#10682](https://github.com/opengovsg/formsg/commit/c9620deee86e52f3a8f4b43d3bb36ef10ebc62e6))
* **workflow:** clarify step headings, approval roles and recipients (#10681) ([#10681](https://github.com/opengovsg/formsg/commit/6b80f33e24e9ee041076cb0309536c880c234fb8))
* **workflow:** guide step setup through accordions (#10683) ([#10683](https://github.com/opengovsg/formsg/commit/0512954645cd9a8bee5c9dedfc6090b6d3e0b1b3))

## [9.85.0](https://github.com/opengovsg/formsg/compare/v9.84.8...v9.85.0) (2026-11-30)


### Features

* **mrf:** store V1 attachment copies in the shared attachment bucket (#10685) ([#10685](https://github.com/opengovsg/formsg/commit/34e2e2ee10a059ce26f4a9d4a860c8139357e7dc))


### Bug Fixes

* **express:** forward async handler rejections to the error handler (#10688) ([#10688](https://github.com/opengovsg/formsg/commit/3e6c40c2ddb97ad9ae2c8a0734fc4014f62f4e56))

## [9.84.8](https://github.com/opengovsg/formsg/compare/v9.84.7...v9.84.8) (2026-11-30)


### Bug Fixes

* **bounce:** ignore Undetermined bounces when flagging recipients (#10687) ([#10687](https://github.com/opengovsg/formsg/commit/c87bb336c6bedcfb6ad3b334a6a9a5dc13892199))
* **mrf:** reject non-editable field with no previous response (#10667) ([#10667](https://github.com/opengovsg/formsg/commit/e954e169c842eb3adf85428eb0a2be9fb4739b8f))


### CI

* **sdk:** run every sdk suite so the coverage threshold holds (#10678) ([#10678](https://github.com/opengovsg/formsg/commit/9ed609e62e8d3d8ae6e1178f3a3c13520fba7824))

## [9.84.7](https://github.com/opengovsg/formsg/compare/v9.84.6...v9.84.7) (2026-11-27)

## [9.84.6](https://github.com/opengovsg/formsg/compare/v9.84.5...v9.84.6) (2026-11-26)

## [9.84.5](https://github.com/opengovsg/formsg/compare/v9.84.4...v9.84.5) (2026-11-26)


### Tests

* **mrf:** expect legacy toggle on for unset format with a URL (#10675) ([#10675](https://github.com/opengovsg/formsg/commit/6044da6c1de411604b851994038a56ca6d5f4554))

## [9.84.4](https://github.com/opengovsg/formsg/compare/v9.84.3...v9.84.4) (2026-11-26)


### Bug Fixes

* **mrf:** show legacy webhook toggle as on for unset format with a URL (#10674) ([#10674](https://github.com/opengovsg/formsg/commit/158603aa6af1912d5ad6894e06583bb9aed1ec2c))
* **storage:** send email notifications even when the webhook fails (#10650) ([#10650](https://github.com/opengovsg/formsg/commit/1a57433d82b7ce5fb99528404e32f0f9757975af))

## [9.84.3](https://github.com/opengovsg/formsg/compare/v9.84.2...v9.84.3) (2026-11-26)


### Bug Fixes

* **mrf:** reject submissions that leave out required fields (#10671) ([#10671](https://github.com/opengovsg/formsg/commit/3aa2a7ceb0a53bd02633fcff603513a91f7a99d9))

## [9.84.2](https://github.com/opengovsg/formsg/compare/v9.84.1...v9.84.2) (2026-11-26)


### Bug Fixes

* **public-form:** look up postal codes through a backend OneMap proxy (#10670) ([#10670](https://github.com/opengovsg/formsg/commit/9d492c9256c8a164bdd6b7c9e9cc5880b5c97935))


### CI

* **preview:** build a Render preview on every team PR (#10660) ([#10660](https://github.com/opengovsg/formsg/commit/bc29e3cc2b93d3dbd732a2c1a83b9167c19092e3))

## [9.84.1](https://github.com/opengovsg/formsg/compare/v9.84.0...v9.84.1) (2026-11-25)


### Bug Fixes

* **public-form:** keep URL prefill after Singpass login (#10668) ([#10668](https://github.com/opengovsg/formsg/commit/05c13d4b91037fbefb97c44a1a6eb3ac34349f91))


### CI

* move develop merges to GitHub's native merge queue (#10658) ([#10658](https://github.com/opengovsg/formsg/commit/59e008d6529b16ef0eb66a580c5e5de1e97d7c32))

## [9.84.0](https://github.com/opengovsg/formsg/compare/v9.83.0...v9.84.0) (2026-11-25)


### Features

* **attachments:** let admins restrict the file types an attachment question accepts (#10598) ([#10598](https://github.com/opengovsg/formsg/commit/ab2a73952019f22fa8520176b38bd565e5336915))


### Dependencies

* **deps:** upgrade react-email and keep its CLI out of production (#10651) ([#10651](https://github.com/opengovsg/formsg/commit/ba7f7dc057f14e652d09764a0f85c15c7e36ddb6))

## [9.83.0](https://github.com/opengovsg/formsg/compare/v9.82.0...v9.83.0) (2026-11-24)


### Features

* force refresh modal when backend crosses a major version (#9840) ([#9840](https://github.com/opengovsg/formsg/commit/404823e3c6c013628bc156b720f73065e6856c18))


### Dependencies

* **deps:** bump nodemailer to 10.4.1 (#10564) ([#10564](https://github.com/opengovsg/formsg/commit/c47821f160a41acd8f23a2939fc33ec925ccf275))

## [9.82.0](https://github.com/opengovsg/formsg/compare/v9.81.0...v9.82.0) (2026-11-24)


### Dependencies

* **deps:** upgrade react-router to 7 (#10578) ([#10578](https://github.com/opengovsg/formsg/commit/03101492c8bbeec3cf431d8136bda41509daa34e))


### Chores

* **frontend:** enable react-router v6 future flags (#10570) ([#10570](https://github.com/opengovsg/formsg/commit/2adbe06c9359f0744c8a9767969ac489336c41c4))
* add product tag for Datadog usage attribution (paths 2 and 3) (#10643) ([#10643](https://github.com/opengovsg/formsg/commit/da31e077227435a4ca7159dbdb21ef27d9580f31))

## [9.81.0](https://github.com/opengovsg/formsg/compare/v9.80.0...v9.81.0) (2026-11-24)


### Dependencies

* **deps:** bump zod to 4.6.6 and point imports back at zod (#10572) ([#10572](https://github.com/opengovsg/formsg/commit/3eead90a814eaec0defba23bcb3cd359d8279ab5))


### Chores

* **flags:** remove the enable-auth-callback-forwarding flag (#10644) ([#10644](https://github.com/opengovsg/formsg/commit/fdaab146a6914d1d8fe17b055bac178f33624a34))
* **flags:** remove the ogp-awareness flag (#10645) ([#10645](https://github.com/opengovsg/formsg/commit/e15700bc11647f6a87c3a019f23f7c967c23bf32))


### Refactors

* **backend:** move backend zod schemas to the zod/v4 API (#10568) ([#10568](https://github.com/opengovsg/formsg/commit/2656223aabbee2d18aaf803ed8f9bd0ac05f9f1f))
* **shared:** move shared zod schemas to the zod/v4 API (#10569) ([#10569](https://github.com/opengovsg/formsg/commit/2108fe5fc8a6481c664fd52d0f54967c17894be4))

## [9.80.0](https://github.com/opengovsg/formsg/compare/v9.79.1...v9.80.0) (2026-11-24)


### Features

* **workflow-actions:** ask what happens after a send back correction (#10636) ([#10636](https://github.com/opengovsg/formsg/commit/861fd0b4e74fcb413df1fa494bee430b480a3a55))


### Bug Fixes

* **workflow:** ask to close the form before starting workflow setup (#10640) ([#10640](https://github.com/opengovsg/formsg/commit/26d5b8dbdcbf7b50488945e082dff1879449c56f))
* **workflow:** refuse to add workflow steps while the form is open (#10641) ([#10641](https://github.com/opengovsg/formsg/commit/427d3ea6d956bc9fb33c83c0b629c93931e47b17))
* **workflow:** start the send back modal with no step selected (#10635) ([#10635](https://github.com/opengovsg/formsg/commit/6a549625ea851c794eb7aabfb46a0ba3e2080816))

## [9.79.1](https://github.com/opengovsg/formsg/compare/v9.79.0...v9.79.1) (2026-11-24)


### Bug Fixes

* **mrf:** match Storage email JSON for signatures, addresses and checkbox Others (#10629) ([#10629](https://github.com/opengovsg/formsg/commit/cfb9f18bdb5703bf753147782ac322f2f952393b))

## [9.79.0](https://github.com/opengovsg/formsg/compare/v9.78.1...v9.79.0) (2026-11-24)


### Features

* **responses:** plain-English copy for the attachments download modal (#10634) ([#10634](https://github.com/opengovsg/formsg/commit/24b4c1f14fdfcc2a35c2e0cc01884849ee966655))
* **workflow:** let a step send to typed emails, Email fields and Dropdowns together (#10593) ([#10593](https://github.com/opengovsg/formsg/commit/12b2ff54a12090508efeb8cb62fd8540643a4c3c))

## [9.78.1](https://github.com/opengovsg/formsg/compare/v9.78.0...v9.78.1) (2026-11-23)


### Chores

* **flags:** remove five low-risk feature flags (#10630) ([#10630](https://github.com/opengovsg/formsg/commit/a949c25f3873629e0a62d0f5a748c26ba95c03fd))
* **flags:** remove the wogad-login flag (#10631) ([#10631](https://github.com/opengovsg/formsg/commit/0b6534d9984bfd956f538a2e9d612d1df85b57ca))

## [9.78.0](https://github.com/opengovsg/formsg/compare/v9.77.0...v9.78.0) (2026-11-23)


### Features

* **responses:** download responses as one zip (#10512) ([#10512](https://github.com/opengovsg/formsg/commit/c8c316b086c33eccabf84a14c11c78dafaada596))
* **responses:** track download version and how each download ends (#10620) ([#10620](https://github.com/opengovsg/formsg/commit/afb37d9b26fe228e652ed75a5c8abe4975793b89))

## [9.77.0](https://github.com/opengovsg/formsg/compare/v9.76.0...v9.77.0) (2026-11-23)


### Features

* **settings:** add Integrations tab with a JSON toggle for email notifications (#10626) ([#10626](https://github.com/opengovsg/formsg/commit/3e8c3a8002ad5b9e4ba67339c979db58bc42b2e7))
* **settings:** show Beta badge on the Multi-lang side nav tab (#10627) ([#10627](https://github.com/opengovsg/formsg/commit/b4beefc3a82e3c42f576c089a7686c5bfef2678d))


### Bug Fixes

* **end-page:** align thank-you paragraph typography with other admin content (#9756) ([#9756](https://github.com/opengovsg/formsg/commit/2fcdec11e67751b89b1d094e967fa94c95d23b5e))
* **payments:** update payments settings copy (#10612) ([#10612](https://github.com/opengovsg/formsg/commit/305d9d0b454b898f708c84f959aedc45825b6a74))

## [9.76.0](https://github.com/opengovsg/formsg/compare/v9.75.1...v9.76.0) (2026-11-19)


### Features

* **mrf:** format email tables like Storage behind keep-v4-table (#10623) ([#10623](https://github.com/opengovsg/formsg/commit/00504c99cb0f7970acc7d9ceb8895441dea9ce07))


### Bug Fixes

* **forms:** require login on email mode feedback routes (#10565) ([#10565](https://github.com/opengovsg/formsg/commit/3bd37a45da129b1d010eb53b6f9c2de7dfa67415))
* **mrf:** format email dates like Storage behind keep-v4-date (#10624) ([#10624](https://github.com/opengovsg/formsg/commit/7d9722ab58dc1bc8df17b4889e985846eb3d10dd))


### Tests

* **payments:** fix payments controller tests broken by the previous payment lookup flag (#10618) ([#10618](https://github.com/opengovsg/formsg/commit/0b17dcd13e08b52b6c917d092e43b01ac1bca548))

## [9.75.1](https://github.com/opengovsg/formsg/compare/v9.75.0...v9.75.1) (2026-11-19)


### Bug Fixes

* **corppass:** explain Entity ID in UEN field details (#10611) ([#10611](https://github.com/opengovsg/formsg/commit/bb34c7881c5bdc874359c674a67c7cf8002f7f33))
* **create:** list workflow and logic fields in question order (#10607) ([#10607](https://github.com/opengovsg/formsg/commit/7d71dff878b8d7830ad04d6c2d22eacc2ecaf21a))
* **responses:** make filter and sort menu headings consistent (#10610) ([#10610](https://github.com/opengovsg/formsg/commit/7ca6c05ba7bbf6886c0e88d90727377888d25d32))
* **results:** save the v1/v2 dashboard choice per form (#10604) ([#10604](https://github.com/opengovsg/formsg/commit/db3f830ddad5164f84c3744afd20fc007ad39215))


### Refactors

* **payments:** serve payment page state from the payment info response (#10614) ([#10614](https://github.com/opengovsg/formsg/commit/04dffdec483e6366378e6a9b11d8c889474c75f2))

## [9.75.0](https://github.com/opengovsg/formsg/compare/v9.74.2...v9.75.0) (2026-11-18)


### Features

* **myinfo:** gate children fields by GrowthBook flags, remove beta flag (#10603) ([#10603](https://github.com/opengovsg/formsg/commit/112316833d3dac2276d98e727c312208157d2dc0))

## [9.74.2](https://github.com/opengovsg/formsg/compare/v9.74.1...v9.74.2) (2026-11-18)


### Bug Fixes

* **e2e:** update encrypt-submission helpers for #10599 (#10602) ([#10599](https://github.com/opengovsg/formsg/commit/ca64732c7f4138e8a66530a7e72e6bbef20557f9))
* **results:** v1 header like v2, even Filter gaps, Workflow status All (#10605) ([#10605](https://github.com/opengovsg/formsg/commit/f29a1415da5b2bcea53a2b6ef8d80f23e57e30be))
* **workflow:** restart the guided wrap-up when the workflow is deleted (#10606) ([#10606](https://github.com/opengovsg/formsg/commit/0565a8f3dca8e9ed3d3cbe9229e00d3826480577))


### Chores

* **flags:** drop three registry keys nothing reads (#10589) ([#10589](https://github.com/opengovsg/formsg/commit/ee13d4bad5aa57a3f33b5f3fe72914dc2a10db09))
* **flags:** remove 12 launched UI feature flags (#10599) ([#10599](https://github.com/opengovsg/formsg/commit/441129100beb5e3846548b49421022fcc3d0a11d))

## [9.74.1](https://github.com/opengovsg/formsg/compare/v9.74.0...v9.74.1) (2026-11-17)


### Bug Fixes

* **workflow:** show Fields to fill on a step card with no fields (#10596) ([#10596](https://github.com/opengovsg/formsg/commit/785474406e4e8533baba1f650e93164923ce7333))


### Chores

* **flags:** remove four never-launched feature flags (#10587) ([#10587](https://github.com/opengovsg/formsg/commit/7d2af386feaa18889a022352cf8ec3e2fc9b4441))

## [9.74.0](https://github.com/opengovsg/formsg/compare/v9.73.0...v9.74.0) (2026-11-17)


### Features

* **login:** pick login from one radio and show Login first in workflow steps (#10588) ([#10588](https://github.com/opengovsg/formsg/commit/5b8107ecdd18053ee0e4f4245ab1db1082af3487))
* **paper-forms-tracking:** v4.1 ask a form's origin when it's opened from the dashboard (#10591) ([#10591](https://github.com/opengovsg/formsg/commit/131c3df23ff7cfc8cedbc8c98b9ec18916235bfc))


### Bug Fixes

* **preview:** show Myinfo fields as a Singaporean sees them (#10571) ([#10571](https://github.com/opengovsg/formsg/commit/884171af86b60135a25c9ef79dcc1cd70fec4d0d))


### CI

* **deploy:** give the prod deploy job 2 hour AWS credentials (#10585) ([#10585](https://github.com/opengovsg/formsg/commit/a53b05c10af7d7668396d91dfc633ca5b9597a5c))
* **render:** load UAT GrowthBook flags on PR previews (#10590) ([#10590](https://github.com/opengovsg/formsg/commit/d443e6c5e89983cf1a57360b9e007913bf56201c))

## [9.73.0](https://github.com/opengovsg/formsg/compare/v9.72.0...v9.73.0) (2026-11-16)


### Features

* **attachments:** accept the same file types as Highway (#9829) ([#9829](https://github.com/opengovsg/formsg/commit/ef4e3eb9b8f15071d1e04a8d7a4f59d5adb86b32))
* **responses:** label attachments [attachment] in every output (#10508) ([#10508](https://github.com/opengovsg/formsg/commit/b4fe34d1158349d6ccf99345d6ba9f9b3181f242))

## [9.72.0](https://github.com/opengovsg/formsg/compare/v9.71.4...v9.72.0) (2026-11-13)


### Features

* **bounce:** add flag to stop bounced-submission SMSes and update copy (#10581) ([#10581](https://github.com/opengovsg/formsg/commit/80bc9efa654c302ef911b1721205aa389c8768f0))

## [9.71.4](https://github.com/opengovsg/formsg/compare/v9.71.3...v9.71.4) (2026-11-13)


### Bug Fixes

* **step-login:** show activation blockers below the status banner (#10562) ([#10562](https://github.com/opengovsg/formsg/commit/c8f079c20e9dd78858272a6107c731fc48146a8f))

## [9.71.3](https://github.com/opengovsg/formsg/compare/v9.71.2...v9.71.3) (2026-11-12)


### Bug Fixes

* **synthetics:** pick the form-origin option by its real value (#10577) ([#10577](https://github.com/opengovsg/formsg/commit/a110a118ead4523a0fa33b919f20f67c5c782f0b))


### Chores

* **ci:** merge PRs through a Mergify queue (#10576) ([#10576](https://github.com/opengovsg/formsg/commit/11ef5debcdf3e65ae8b8fd7079cf3fc3cf632e62))

## [9.71.2](https://github.com/opengovsg/formsg/compare/v9.71.1...v9.71.2) (2026-11-12)


### Bug Fixes

* **frontend:** repair SettingsGeneralPage stories imports and flag (#10575) ([#10575](https://github.com/opengovsg/formsg/commit/914a653e32a08889cb4be1dadc36ac8ec6c8df10))

## [9.71.1](https://github.com/opengovsg/formsg/compare/v9.71.0...v9.71.1) (2026-11-12)


### Dependencies

* **deps:** bump node to 22.23.5 for Nov 2026 security release (#10574) ([#10574](https://github.com/opengovsg/formsg/commit/4216d23cb28d5b9b1f57c7f5ee946a5f9ffc8668))

## [9.71.0](https://github.com/opengovsg/formsg/compare/v9.70.1...v9.71.0) (2026-11-12)


### Features

* **myinfo:** stop accepting bcrypt MyInfo field hashes (#10526) ([#10526](https://github.com/opengovsg/formsg/commit/f5dea3e84ca09521ded2d165f6dab8e9a414253b))
* **paper-forms-tracking:** v4 ask one origin question when creating or opening a form (#10557) ([#10557](https://github.com/opengovsg/formsg/commit/021b8202d9f91f7f9f7b7b34732a917720579eff))

## [9.70.1](https://github.com/opengovsg/formsg/compare/v9.70.0...v9.70.1) (2026-11-11)


### CI

* **deploy:** let a new ECS deploy take over an in-progress one (#10567) ([#10567](https://github.com/opengovsg/formsg/commit/e509a27b5ec39f4026599f30a0be3652804c99d5))
* **synthetics:** accept the redesigned workflow intro in the MRF journey (#10551) ([#10551](https://github.com/opengovsg/formsg/commit/2a65be198b5a53d4b586f2c5af66f439f0cc6b25))


### Refactors

* **workflow:** remove the workflow-builder-redesign flag (#10566) ([#10566](https://github.com/opengovsg/formsg/commit/6725c7afc4d439acb228ab2cd8020d1a51c932ff))

## [9.70.0](https://github.com/opengovsg/formsg/compare/v9.69.0...v9.70.0) (2026-11-11)


### Features

* **analytics:** log which filters were applied on results download (#10560) ([#10560](https://github.com/opengovsg/formsg/commit/47c1f1d8f8b63b6180d10180566029def3032f5f))
* **myinfo:** write MyInfo field hashes as HMAC (#10525) ([#10525](https://github.com/opengovsg/formsg/commit/4b8c4a6cc1446818a215ea935ba560a896630ab1))


### Bug Fixes

* **step-login:** save step before adding fields, tidy Settings cards (#10556) ([#10556](https://github.com/opengovsg/formsg/commit/e2fe91f4402838a9c9379276c13886ca91079c83))

## [9.69.0](https://github.com/opengovsg/formsg/compare/v9.68.0...v9.69.0) (2026-11-11)


### Features

* **myinfo:** accept HMAC hashes when checking MyInfo fields (#10524) ([#10524](https://github.com/opengovsg/formsg/commit/a071d85625db365fca6e09e0fd3a8165ad24ab7e))
* **settings:** remove the response deadline flag and beta badge (#10553) ([#10553](https://github.com/opengovsg/formsg/commit/5fa64d8a9ccfd1093191deaf7a502331d7d58bfd))

## [9.68.0](https://github.com/opengovsg/formsg/compare/v9.67.1...v9.68.0) (2026-11-10)


### Features

* **workflow-actions:** hide Reassign once sent back to step 1 (#10543) ([#10543](https://github.com/opengovsg/formsg/commit/95cd3817f63aed8a8ccd5d6daab5bd9a250463a4))


### CI

* **synthetics:** drop the liveness tests from the smoke gate (#10527) ([#10527](https://github.com/opengovsg/formsg/commit/cc80fd90c88769ce9343f57623df80568a54aa53))

## [9.67.1](https://github.com/opengovsg/formsg/compare/v9.67.0...v9.67.1) (2026-11-10)


### Bug Fixes

* **responses:** drop workflow CSV columns for submissions with no workflow (#10550) ([#10550](https://github.com/opengovsg/formsg/commit/b0f05c0b9a567171513543acf5ab46cf9dde1f14))

## [9.67.0](https://github.com/opengovsg/formsg/compare/v9.66.1...v9.67.0) (2026-11-10)


### Features

* **admin-form:** step logins in Settings, deletion, palette and preview (#10454) ([#10454](https://github.com/opengovsg/formsg/commit/a316aaa141c8a8e74026b06549f5d467a6c781c4))
* **mrf:** respondent kill switch for later-step login (#10531) ([#10531](https://github.com/opengovsg/formsg/commit/5f4c9e059857456251d4780c9b082014937240b7))
* **workflow:** edit a step's login in the workflow editor (#10453) ([#10453](https://github.com/opengovsg/formsg/commit/dd3c084fee76a055a04af596dac82f90f7d93055))

## [9.66.1](https://github.com/opengovsg/formsg/compare/v9.66.0...v9.66.1) (2026-11-06)


### Bug Fixes

* **responses:** show matching counts beside view names (#10516) ([#10516](https://github.com/opengovsg/formsg/commit/77f80274e57fb2ec029641723ca67a5dc4fff132))
* **workflow-actions:** clarify step recipients (#10515) ([#10515](https://github.com/opengovsg/formsg/commit/f5689c2cc3efbe4cadd89e1a11f918f8f45c8d6e))


### Dependencies

* **deps:** bump mongoose to 7.8.13 (#10544) ([#10544](https://github.com/opengovsg/formsg/commit/3d4adfbfd24bec8733979a37e31b2810864d40f1))

## [9.66.0](https://github.com/opengovsg/formsg/compare/v9.65.0...v9.66.0) (2026-11-06)


### Features

* **submission:** read both submission types on storage mode forms (#10540) ([#10540](https://github.com/opengovsg/formsg/commit/9897996324279cb8075e89fc62134ad6429d392e))

## [9.65.0](https://github.com/opengovsg/formsg/compare/v9.64.0...v9.65.0) (2026-11-06)


### Features

* **guardduty:** add zip-packaged scanner alongside the container image (#10501) ([#10501](https://github.com/opengovsg/formsg/commit/68a10424adab85aafc8195a8243d9053ee4b7b80))
* **results:** log filter, sort and column changes to analyticsEvents (#10536) ([#10536](https://github.com/opengovsg/formsg/commit/e320ead8bd4da8175b19b2d4eee8580f38cc8527))


### Bug Fixes

* **admin-form:** standardise transfer-all-forms responses (#10519) ([#10519](https://github.com/opengovsg/formsg/commit/66a4eacef648f1bd8623dffffce7c683c370fdbe))
* **frontend:** redact key and token from telemetry page URLs (#10520) ([#10520](https://github.com/opengovsg/formsg/commit/b0681f88239bcc938e6d93a741fbd4b454ccca69))
* **otp:** hash OTPs with a bcrypt cost of 10 (#10523) ([#10523](https://github.com/opengovsg/formsg/commit/9023984d51e63616a753c4364f19b22f74e11090))
* **responses:** truncate long column headers on the v2 dashboard (#10534) ([#10534](https://github.com/opengovsg/formsg/commit/0fde948239b44a595fab24d927b39f2f26cdddb1))


### Dependencies

* **deps:** override patched joi, follow-redirects, qs, ip-address, fflate, pbkdf2 (#10529) ([#10529](https://github.com/opengovsg/formsg/commit/95a3ba0d9141a1e0a21647e10a88f744c626a1f2))

## [9.64.0](https://github.com/opengovsg/formsg/compare/v9.63.0...v9.64.0) (2026-11-05)


### Features

* **mrf:** let admins save a login on later workflow steps (#10451) ([#10451](https://github.com/opengovsg/formsg/commit/380799c099b998ec56dd3f49f29025f6ffdb96f6))
* **mrf:** let respondents log in on a later workflow step (#10447) ([#10447](https://github.com/opengovsg/formsg/commit/6897313f6e1697f5689678f98028a2273a5a0441))


### Bug Fixes

* **admin-form:** drop form title from authorization error messages (#10502) ([#10502](https://github.com/opengovsg/formsg/commit/8f415fb14c81678f7c851b6a80a4b7afea0f8961))
* **attachments:** bound zip inspection depth and entry count (#10499) ([#10499](https://github.com/opengovsg/formsg/commit/73bf8517dcddc2c871fde67748e559b1abfbf9bb))
* **auth:** regenerate the session identifier on login (#10493) ([#10493](https://github.com/opengovsg/formsg/commit/be6782e02e8630bf3eec04da7b38dcb336d29c71))
* **settings:** require edit access to read form settings (#10500) ([#10500](https://github.com/opengovsg/formsg/commit/b3c5c0099e3bba162dce92c56bbb1f0466cdbed0))

## [9.63.0](https://github.com/opengovsg/formsg/compare/v9.62.0...v9.63.0) (2026-11-04)


### Features

* **mrf:** step login types, schema and Myinfo scoping (#10445) ([#10445](https://github.com/opengovsg/formsg/commit/d76b5ac33c8bf72888625bff8d22047d9198fb6a))

## [9.62.0](https://github.com/opengovsg/formsg/compare/v9.61.0...v9.62.0) (2026-11-04)


### Features

* **responses:** filter workflow status by checking statuses (#10497) ([#10497](https://github.com/opengovsg/formsg/commit/e4803234586ec546fd25af5ff80650cb1307e90a))


### Bug Fixes

* **uen:** accept hidden entity types in the browser (#10498) ([#10498](https://github.com/opengovsg/formsg/commit/5f2ec59c3505e96098cbad0fd84f87f8cd424600))

## [9.61.0](https://github.com/opengovsg/formsg/compare/v9.60.2...v9.61.0) (2026-11-04)


### Features

* **workspace:** gate create-form escape hatch behind escape-hatch flag (#10476) ([#10476](https://github.com/opengovsg/formsg/commit/48c445faf958e5f5ca59b06847bc90f1304dfaef))


### Tests

* **submission:** run transactional single-submission checks on a replica set (#10491) ([#10491](https://github.com/opengovsg/formsg/commit/ad67ece8b8943e952d53cb7931135d2c1ba3a1df))

## [9.60.2](https://github.com/opengovsg/formsg/compare/v9.60.1...v9.60.2) (2026-11-03)


### Bug Fixes

* **backend:** check SNS topic (#10494) ([#10494](https://github.com/opengovsg/formsg/commit/0628f5a563d2c1ed6eb9a49d46f6ab8bf2c933c2))


### Tests

* **storybook:** stop stories calling the real backend (#10487) ([#10487](https://github.com/opengovsg/formsg/commit/a7e7c3c087ecfe35e80164d8c13d52ee3c91d2e8))

## [9.60.1](https://github.com/opengovsg/formsg/compare/v9.60.0...v9.60.1) (2026-11-02)


### Bug Fixes

* **mrf:** query the base submission model in the single-submission check (#10488) ([#10488](https://github.com/opengovsg/formsg/commit/5cea998c725ca32d3e6566d5be46ca9043703dcf))
* **submission:** retry clean-file S3 download once after backoff (#10443) ([#10443](https://github.com/opengovsg/formsg/commit/4cf9948e795487224ec13b44bd5feb8712f619af))

## [9.60.0](https://github.com/opengovsg/formsg/compare/v9.59.0...v9.60.0) (2026-11-02)


### Features

* **workflow-actions:** refuse superseded step links and stale webhook retries (#10433) ([#10433](https://github.com/opengovsg/formsg/commit/963ac60d47c001b7cfab532ba94459d13bfe463b))
* **workflow-actions:** send a pending workflow back to an earlier step (#10432) ([#10432](https://github.com/opengovsg/formsg/commit/e940d876d27ebc8ace17b43e4866a6460079d19b))
* **workflow-actions:** send back from the response drawer (#10434) ([#10434](https://github.com/opengovsg/formsg/commit/76c32de11f15e955cf643a0e6d0efff34f505cc2))
* **workflow-actions:** send back to step 1 on no-login forms (#10469) ([#10469](https://github.com/opengovsg/formsg/commit/f49f60abac5de5ed4c6013466f58e538aa5b3909))
* **workflow-actions:** send link tokens on load and keep drafts per link (#10435) ([#10435](https://github.com/opengovsg/formsg/commit/09eb8fe844dde8dc7a3efcd300f8a51c63bc1129))
* **workflow:** list steps from step submitted events in the activity log (#10430) ([#10430](https://github.com/opengovsg/formsg/commit/83711595bd23cb551cfc45c8c814b46a0ce1ded1))
* **workflow:** record step submitted events with snapshot links (#10429) ([#10429](https://github.com/opengovsg/formsg/commit/300543d4e06f4a162ff4dd1e70802554d7b9b7d5))


### Bug Fixes

* **mrf:** count pre-migration storage responses for single submission (#10441) ([#10441](https://github.com/opengovsg/formsg/commit/5e55ffa55918a6d43ff95babefdc9a1839767605))
* **mrf:** type a zero-step completion email as the admin notification (#10440) ([#10440](https://github.com/opengovsg/formsg/commit/b509b08566bc543c4df1351139a40fe8c8711a21))

## [9.59.0](https://github.com/opengovsg/formsg/compare/v9.58.5...v9.59.0) (2026-11-02)


### Features

* accept hidden UEN entity types from SSM (#10470) ([#10470](https://github.com/opengovsg/formsg/commit/c0d5ffb67f29235aebc5896298f1dc46c4041e1d))


### Bug Fixes

* **calendar:** select today when the Today button is clicked (#10437) ([#10437](https://github.com/opengovsg/formsg/commit/93cb5c37d263ff68a9104a5c3b9b5d685531fa62))
* **results:** accept a same-day date range on the metadata endpoint (#10436) ([#10436](https://github.com/opengovsg/formsg/commit/63486e7569733233a018d9cfbcf303146353d88b))


### Tests

* **e2e:** make the dashboard modal handlers unable to hang (#10471) ([#10471](https://github.com/opengovsg/formsg/commit/66c6de3b5e3ce5ab9c5551fa7f5227d220fa1ad2))

## [9.58.5](https://github.com/opengovsg/formsg/compare/v9.58.4...v9.58.5) (2026-11-02)


### Bug Fixes

* **guardduty:** export _HANDLER so aws-lambda-ric 4 starts on Lambda (#10466) ([#10466](https://github.com/opengovsg/formsg/commit/089adc3066f9f67252aff8f39cefe353024081ad))
* **results:** label the timestamp column Timestamp on every form (#10439) ([#10439](https://github.com/opengovsg/formsg/commit/8cf4fd219572c3c0c648dfa10210dfda7c6b9271))
* ICU delete label, Corppass preview UEN, NRIC row gap, session storage write-back (#10444) ([#10444](https://github.com/opengovsg/formsg/commit/789a716188becbe5cc52edcf6b47c7f9f1cbc2f8))


### Tests

* fix flaky frontend_test and storage-mode e2e (#10465) ([#10465](https://github.com/opengovsg/formsg/commit/9048243e0992d56ec1de3c9807baef286961653b))

## [9.58.4](https://github.com/opengovsg/formsg/compare/v9.58.3...v9.58.4) (2026-11-02)


### Bug Fixes

* **synthetics:** step through form-origin screen before extracting secret key (#10418) ([#10418](https://github.com/opengovsg/formsg/commit/6b49cb4e3b99ca694fc68eafb0566d6e7dbfd2ce))


### Chores

* **guardduty:** bump aws-lambda-ric to 4.0.2 (#10442) ([#10442](https://github.com/opengovsg/formsg/commit/67e03f7feda44fd6388ab105c3ae20a117af8da9))

## [9.58.3](https://github.com/opengovsg/formsg/compare/v9.58.2...v9.58.3) (2026-10-30)


### Bug Fixes

* **date-range-picker:** show a value changed from outside the picker (#10421) ([#10421](https://github.com/opengovsg/formsg/commit/32680e50811d8f6f530d899e16baa745da645435))
* **results:** fit the toolbar menus on narrow windows and long column names (#10423) ([#10423](https://github.com/opengovsg/formsg/commit/cc4607df172d867e0e1a79e06c0e7677407c2c6b))
* **results:** switch to a saved view once it is created (#10420) ([#10420](https://github.com/opengovsg/formsg/commit/70bdbb9a6c4951ad640c5d27ad17e1df483bc4f2))

## [9.58.2](https://github.com/opengovsg/formsg/compare/v9.58.1...v9.58.2) (2026-10-29)


### Bug Fixes

* **workflow-actions:** notify stop recipients from one email field (#10411) ([#10411](https://github.com/opengovsg/formsg/commit/9ecfde74d5f22909d2a0177085e1759ab98265d6))


### CI

* **synthetics:** manage smoke tests as code and add CUJ/MRF journeys (#10367) ([#10367](https://github.com/opengovsg/formsg/commit/b54f7747929276d5ebdb1f2551b6a6f0c6ff1cf8))

## [9.58.1](https://github.com/opengovsg/formsg/compare/v9.58.0...v9.58.1) (2026-10-28)


### Bug Fixes

* retry transient failures behind submission 5xxs (#10410) ([#10410](https://github.com/opengovsg/formsg/commit/d59a0cc3748d994974006b29921d7c1f115285f4))

## [9.58.0](https://github.com/opengovsg/formsg/compare/v9.57.1...v9.58.0) (2026-10-28)


### Features

* **admin-form:** align settings and results navigation (#10380) ([#10380](https://github.com/opengovsg/formsg/commit/cdd11986bed53955d60cc28633b12cca9111fe70))
* **admin-form:** share the labelled navigation rail (#10381) ([#10381](https://github.com/opengovsg/formsg/commit/7d13384c075ecd0fa1f773688b9a6eed17637755))
* **results:** ask for CSAT after a successful download (#10408) ([#10408](https://github.com/opengovsg/formsg/commit/f371672f5373525ca2a7798bc8c5e3ba8469a34d))


### Bug Fixes

* **results:** keep toolbar labels down to 1120px wide windows (#10405) ([#10405](https://github.com/opengovsg/formsg/commit/f40cc59cd272261cdd012ce97e98044d94e1bcfd))
* **workflow-actions:** clarify assign and stop dialogs (#10390) ([#10390](https://github.com/opengovsg/formsg/commit/02e6d0978f117809e774abcd609f77bd00834a44))

## [9.57.1](https://github.com/opengovsg/formsg/compare/v9.57.0...v9.57.1) (2026-10-28)


### Bug Fixes

* **workflow-actions:** evaluate the flag with the acting admin's email (#10404) ([#10404](https://github.com/opengovsg/formsg/commit/9f5de2c99cc92d2effded763c4d5883bfa573e73))

## [9.57.0](https://github.com/opengovsg/formsg/compare/v9.56.0...v9.57.0) (2026-10-28)


### Features

* clarify workflow activity events and icons (#10354) ([#10354](https://github.com/opengovsg/formsg/commit/3888fbcf11d086c220c48bd0caf48643d0842c25))
* organise response drawer layout and actions (#10353) ([#10353](https://github.com/opengovsg/formsg/commit/2d6e32afa18705e30eda77f003501221d2f607a4))


### Bug Fixes

* **frontend:** stop runaway client-side query refetches feeding RUM errors (#10394) ([#10394](https://github.com/opengovsg/formsg/commit/5f32c0ef5e55971aa449de11a3eddbf1f7382320))


### Dependencies

* **deps:** bump vulnerable dependencies flagged by Endor and Dependabot (#10395) ([#10395](https://github.com/opengovsg/formsg/commit/20d71273288aa8a8eaeda7d65afa63ff1800ccd7))

## [9.56.0](https://github.com/opengovsg/formsg/compare/v9.55.0...v9.56.0) (2026-10-28)


### Features

* **mrf:** [Myinfo] prefix for all verified responses across email and V4 webhook outputs (#10388) ([#10388](https://github.com/opengovsg/formsg/commit/a9e5fe011a245a20b9abc9a4430333a8715a4472))


### Bug Fixes

* **storybook:** make Argos screenshots deterministic (#10389) ([#10389](https://github.com/opengovsg/formsg/commit/c629a7daa955cdf7edcb1e4e612ebedf02a4e56e))
* **storybook:** settle flaky AdminFormCreatePage Argos captures (#10397) ([#10397](https://github.com/opengovsg/formsg/commit/804b4eb0579bebe8ee82c0836d466c4e9731c4f7))


### CI

* **argos:** shard affected stories over at most one shard per file (#10398) ([#10398](https://github.com/opengovsg/formsg/commit/a8a48e1276babe1eaa9e8505050154c70a44767e))

## [9.55.0](https://github.com/opengovsg/formsg/compare/v9.54.7...v9.55.0) (2026-10-27)


### Features

* **webhooks:** include table column labels in V4 metadata (#10344) ([#10344](https://github.com/opengovsg/formsg/commit/87e6160517ce2073dbcb7ad85c9a329ef1561f8f))


### Bug Fixes

* **ci:** harden scripts (#10385) ([#10385](https://github.com/opengovsg/formsg/commit/384a0e84229a19bd97eb2e07f6aeefadaf9769d8))

## [9.54.7](https://github.com/opengovsg/formsg/compare/v9.54.6...v9.54.7) (2026-10-26)


### Bug Fixes

* improve NRIC/FIN and UEN field migration UX (#10350) ([#10350](https://github.com/opengovsg/formsg/commit/74a75d6d34ae50598dd74ce124f19a445eb80ae6))

## [9.54.6](https://github.com/opengovsg/formsg/compare/v9.54.5...v9.54.6) (2026-10-23)


### Bug Fixes

* **payments:** honor global_min_amount_override on MRF submissions (#10378) ([#10378](https://github.com/opengovsg/formsg/commit/17ab7894cb47f14c580b31206af227b393c2e5ab))

## [9.54.5](https://github.com/opengovsg/formsg/compare/v9.54.4...v9.54.5) (2026-10-22)


### Bug Fixes

* **docker:** pin virus scanner base image to node 22.23.4 (#10376) ([#10376](https://github.com/opengovsg/formsg/commit/cff7d39f315b88e97138d5b4fcb4d76bb300d464))

## [9.54.4](https://github.com/opengovsg/formsg/compare/v9.54.3...v9.54.4) (2026-10-22)


### Bug Fixes

* **docker:** bump pnpm use-node-version pin to 22.23.4 (#10374) ([#10374](https://github.com/opengovsg/formsg/commit/12269386b29011fc5adcbafeffeb688ce6858ca6))

## [9.54.3](https://github.com/opengovsg/formsg/compare/v9.54.2...v9.54.3) (2026-10-22)


### Bug Fixes

* **docker:** force cstdint include so canvas compiles under GCC 15 (#10372) ([#10372](https://github.com/opengovsg/formsg/commit/b754425077ce46e530e7cf4f7d70b3a2de230b7d))

## [9.54.2](https://github.com/opengovsg/formsg/compare/v9.54.1...v9.54.2) (2026-10-22)


### Bug Fixes

* **security:** bump Node.js to 22.23.4 for Brotli decoder RCE (#10370) ([#10370](https://github.com/opengovsg/formsg/commit/6b4a0d2216d30f031d6e007aa401c7ff06d893d5))

## [9.54.1](https://github.com/opengovsg/formsg/compare/v9.54.0...v9.54.1) (2026-10-22)


### Bug Fixes

* **children:** clear and lock sub-fields a MyInfo record leaves blank (#10357) ([#10357](https://github.com/opengovsg/formsg/commit/c3a1beae020ac9304eb8e10364183fa08b0e4cc7))
* **drawer:** dim the drawer when a modal opens over it (#10355) ([#10355](https://github.com/opengovsg/formsg/commit/f39f3506eed0977f08b3ec7475c376e2a479c77d))
* **workflow-actions:** send the completion email to reassigned people (#10359) ([#10359](https://github.com/opengovsg/formsg/commit/fb9928baec6d64f8e7fe956b40d09bdeb981d04d))
* **workflow-actions:** show the Stop modal's recipient dropdowns above the modal (#10356) ([#10356](https://github.com/opengovsg/formsg/commit/16485dd8118469bcb7b75f54de16ab4345748629))


### Dependencies

* **deps:** bump follow-redirects override to ^1.16.1 (#10366) ([#10366](https://github.com/opengovsg/formsg/commit/e44b19cf3b061826fb4b08e491a4f6a450a1c11d))

## [9.54.0](https://github.com/opengovsg/formsg/compare/v9.53.0...v9.54.0) (2026-10-21)


### Features

* **analytics:** record product analytics events for Metabase (#10341) ([#10341](https://github.com/opengovsg/formsg/commit/091d8a17cab697b3dcdd85f74196ad2f6dd993f1))


### CI

* **render:** use captcha test keys on PR previews (#10343) ([#10343](https://github.com/opengovsg/formsg/commit/6f62db79e16ffda6be016177b47cc4b5a1ff2e9d))
* **storybook:** replace Chromatic with Argos (#10329) ([#10329](https://github.com/opengovsg/formsg/commit/1a773934ff21ed9b22cc4d24c7fdfb6ddb5c4878))

## [9.53.0](https://github.com/opengovsg/formsg/compare/v9.52.4...v9.53.0) (2026-10-20)


### Features

* **ci:** Datadog synthetics smoke gate for previews, staging and production (#10278) ([#10278](https://github.com/opengovsg/formsg/commit/6641872f0ee5cf6c6c391a891ebc8d4bf08dab60))

## [9.52.4](https://github.com/opengovsg/formsg/compare/v9.52.3...v9.52.4) (2026-10-20)


### Dependencies

* **deps:** remove verified unused dependency declarations (#10339) ([#10339](https://github.com/opengovsg/formsg/commit/394ba8717b4ff2088db1bc26dce184090ee5ab1d))

## [9.52.3](https://github.com/opengovsg/formsg/compare/v9.52.2...v9.52.3) (2026-10-20)


### Dependencies

* **deps:** bump amannn/action-semantic-pull-request from 4.6.0 to 6.1.1 (#10251) ([#10251](https://github.com/opengovsg/formsg/commit/40975631d17776d54df9da72372da8d7ef685d1b))
* **deps:** bump aws-actions/amazon-ecr-login from 2.1.2 to 2.1.7 (#10248) ([#10248](https://github.com/opengovsg/formsg/commit/0a85e14e67d99343c41cfd9d73b8f5f2dc67fa48))
* **deps:** bump aws-actions/amazon-ecs-render-task-definition from c804dfbdd57f713b6c079302a4c01db7017a36fc to 8d79160660ad39c402a16e5fc7cd2a32e8f7d6b7 (#10247) ([#10247](https://github.com/opengovsg/formsg/commit/25c2228395a071adfe5dd06eb67fd84ee180ef08))
* **deps:** bump pnpm/action-setup from 5.0.0 to 6.1.0 (#10250) ([#10250](https://github.com/opengovsg/formsg/commit/01a669ea920e8045af5ceedebaf880017cdb7e69))


### Dev-Dependencies

* **deps-dev:** bump @types/lodash from 4.17.24 to 4.17.26 in /packages/shared (#10253) ([#10253](https://github.com/opengovsg/formsg/commit/5a8bff183196d1d367f79931e8c21864dcbe36fc))
* **deps-dev:** bump eslint-plugin-import from 2.29.1 to 2.32.0 in /packages/shared (#10257) ([#10257](https://github.com/opengovsg/formsg/commit/62e7ef354dcabdda7ca7b72fa638204a513dd05f))
* **deps-dev:** bump eslint-plugin-prettier from 5.5.5 to 5.5.6 in /packages/shared (#10258) ([#10258](https://github.com/opengovsg/formsg/commit/7f961cce7454a837f91893dc3a0eda4be82ced49))


### Chores

* **storybook:** upgrade to Storybook 10 (#10323) ([#10323](https://github.com/opengovsg/formsg/commit/26c1e21c170e87219d93fed8d3e0eaebace290a0))

## [9.52.2](https://github.com/opengovsg/formsg/compare/v9.52.1...v9.52.2) (2026-10-20)


### Bug Fixes

* **mrf:** reject attachment responses without a file part (#10333) ([#10333](https://github.com/opengovsg/formsg/commit/13bedb92abaf6c328047361d987456359ed401a2))

## [9.52.1](https://github.com/opengovsg/formsg/compare/v9.52.0...v9.52.1) (2026-10-20)


### Bug Fixes

* **results:** simplify column selection and filter actions (#10324) ([#10324](https://github.com/opengovsg/formsg/commit/377813f92bf9fc90706e85c812c3822c677ad452))

## [9.52.0](https://github.com/opengovsg/formsg/compare/v9.51.0...v9.52.0) (2026-10-20)


### Features

* **login-fields:** share one 50-field limit across MyInfo and identity fields (#10325) ([#10325](https://github.com/opengovsg/formsg/commit/855782580a4cb96cf5c4a9c72413b70ab85052fd))


### Bug Fixes

* **frontend:** tell admins a shared secret key exposes their responses (#10299) ([#10299](https://github.com/opengovsg/formsg/commit/507b7a604689695301658668bfc77c7d6c4dd5f8))
* **responses:** align drawer header and use table-order arrows (#10328) ([#10328](https://github.com/opengovsg/formsg/commit/7b012891a4d49a97218bf302c9919ae66e7373aa))
* **results:** expect Corppass column headers to read [Myinfo] (#10326) ([#10326](https://github.com/opengovsg/formsg/commit/c93338d9166057a09c22b4a6070ba23aea002a54))

## [9.51.0](https://github.com/opengovsg/formsg/compare/v9.50.0...v9.51.0) (2026-10-19)


### Features

* **results:** filter the responses table column by column (#10303) ([#10303](https://github.com/opengovsg/formsg/commit/27f88337e7993e104d796e1f012136f71d1b863e))
* deep-link Plumber integration tile to AI editor with form context (#10266) ([#10266](https://github.com/opengovsg/formsg/commit/e5fa8822502ae40e4e68a860c229da08ad90cb30))


### Bug Fixes

* **results:** decrypt responses submitted while the table is open, and clear all filters (#10312) ([#10312](https://github.com/opengovsg/formsg/commit/2282aaf4ec798ab6b2aec4d3321389b33805f7b2))
* **results:** drop CSV columns the responses table is not showing (#10293) ([#10293](https://github.com/opengovsg/formsg/commit/211ef6ded71f431c1e218f74afae726f50885311))
* **results:** filter MRF response metadata by the date range (#10301) ([#10301](https://github.com/opengovsg/formsg/commit/c74bed3b74ec91f26525f770b307b7d27ea6dcff))
* **results:** keep columns for deleted fields in the V2 table (#10298) ([#10298](https://github.com/opengovsg/formsg/commit/54934bd1cfcdeee12217260cd88ff8df246a922c))
* **results:** keep responses table header visible while scrolling (v2) (#10297) ([#10297](https://github.com/opengovsg/formsg/commit/fa43064f18a1e975ee543575ab7456f02944caf8))
* **results:** label field columns as the response drawer does (#10296) ([#10296](https://github.com/opengovsg/formsg/commit/58bb361ca7529af5e84772e49464f91144f1fe70))
* **results:** match workflow status in the V2 table search (#10283) ([#10283](https://github.com/opengovsg/formsg/commit/e61bbcb854eda4eeb8a643d8178bcdb9abc6f4b0))
* **results:** replace infinite scroll with a Show more button (#10294) ([#10294](https://github.com/opengovsg/formsg/commit/4577b604afdccf24a53db55bc913968ed89d7872))
* **results:** save changes to the selected view instead of a new one (#10295) ([#10295](https://github.com/opengovsg/formsg/commit/dc9822eab99563b144deb15a8327e4eda6f6f08d))

## [9.50.0](https://github.com/opengovsg/formsg/compare/v9.49.1...v9.50.0) (2026-10-19)


### Features

* **frontend:** polish NRIC field conversion copy (#10300) ([#10300](https://github.com/opengovsg/formsg/commit/c0350137cedcc5afcd8d2ac795482362a59c1de3))
* show the login on NRIC/FIN badges and prefix Corppass answers [Myinfo] (#10309) ([#10309](https://github.com/opengovsg/formsg/commit/4a18a2ee3df213d5b8790f06f7e4cbc57692e2f5))

## [9.49.1](https://github.com/opengovsg/formsg/compare/v9.49.0...v9.49.1) (2026-10-16)


### Bug Fixes

* **auth-sso:** clear cookie before sending 500 on SSO login failure (#10291) ([#10291](https://github.com/opengovsg/formsg/commit/e9d3aed6e898776c4910a9db4be6932f9ce11e20))

## [9.49.0](https://github.com/opengovsg/formsg/compare/v9.48.1...v9.49.0) (2026-10-16)


### Features

* **workflow-actions:** add people to a pending workflow step (#10234) ([#10234](https://github.com/opengovsg/formsg/commit/ba1a5ad722e8dbca15d9f49deb0614ee0aaead97))
* **workflow-actions:** add the gate, events and modal for workflow actions (#10228) ([#10228](https://github.com/opengovsg/formsg/commit/a51242758f3345c7efdc7398ef4c5cd2915999b8))
* **workflow-actions:** send reminders from the response drawer on V2 (#10242) ([#10242](https://github.com/opengovsg/formsg/commit/03d791871c42a79447474da7d007c499676aad8f))
* **workflow-actions:** show the activity log in the response drawer (#10243) ([#10243](https://github.com/opengovsg/formsg/commit/5d02f07be73c43632ab2f3b51e20654b9d3afd67))
* **workflow-actions:** stop a pending workflow (#10229) ([#10229](https://github.com/opengovsg/formsg/commit/55b2a47088853bb485d8e9c3f3cc219d9daa323b))

## [9.48.1](https://github.com/opengovsg/formsg/compare/v9.48.0...v9.48.1) (2026-10-15)


### Bug Fixes

* **frontend:** keep the builder unchanged when the NRIC field flag is off (#10284) ([#10284](https://github.com/opengovsg/formsg/commit/a14341231e945be6ca31b880e67263c3f49246e8))

## [9.48.0](https://github.com/opengovsg/formsg/compare/v9.47.0...v9.48.0) (2026-10-15)


### Features

* **frontend:** let admins add NRIC/FIN and UEN fields (#10269) ([#10269](https://github.com/opengovsg/formsg/commit/87d058d3d8d336b6dc3152b71b61415722fabf94))
* add NRIC/FIN and UEN login identity fields to the form model (#10267) ([#10267](https://github.com/opengovsg/formsg/commit/6afd77b9922f598f705c3dfda6f0caf9c10b6cfc))
* convert "Collect NRIC/FIN/UENs" into identity fields (#10270) ([#10270](https://github.com/opengovsg/formsg/commit/4810e53d80d27656826ce9bf19b63b32789057ce))
* fill and check login identity answers on submit (#10268) ([#10268](https://github.com/opengovsg/formsg/commit/f3684c3576ed0c82fcdfc7db9061d5e879f78a69))

## [9.47.0](https://github.com/opengovsg/formsg/compare/v9.46.6...v9.47.0) (2026-10-14)


### Features

* **results:** align v1 with v2, bulk column toggle, drawer prev/next arrows (#10273) ([#10273](https://github.com/opengovsg/formsg/commit/9dd01ffbfd314fedaf1785829684d74bd9c497de))

## [9.46.6](https://github.com/opengovsg/formsg/compare/v9.46.5...v9.46.6) (2026-10-13)


### Dependencies

* **deps:** resolve handlebars, next, nodemailer Dependabot alerts via overrides (#10276) ([#10276](https://github.com/opengovsg/formsg/commit/db974a577702d39b945f28c29960eaa1def0a596))

## [9.46.5](https://github.com/opengovsg/formsg/compare/v9.46.4...v9.46.5) (2026-10-13)


### Bug Fixes

* **auth-one:** make /login the initiate_login_uri for GSIB/Menlo (#10232) ([#10232](https://github.com/opengovsg/formsg/commit/5e2e622ca9128b5335a459d791173331c9581f9d))


### CI

* **chromatic:** cut unnecessary TurboSnap full rebuilds (#10173) ([#10173](https://github.com/opengovsg/formsg/commit/c3c794036e26a759456d9c019258d4eec6fecb22))
* **chromatic:** upgrade CLI so TurboSnap traces pnpm deps (#10176) ([#10176](https://github.com/opengovsg/formsg/commit/22f81f8263b793cc45d25eb601efa7f274bf1461))


### Dependencies

* **deps:** bump multiparty to 4.3.1 for CVE-2026-87908 (#10274) ([#10274](https://github.com/opengovsg/formsg/commit/ec1e3b42f49c8948ff1a84cab3071687a2876214))

## [9.46.4](https://github.com/opengovsg/formsg/compare/v9.46.3...v9.46.4) (2026-10-12)


### Bug Fixes

* **settings:** remove "Free" tag from Singpass auth option (#10260) ([#10260](https://github.com/opengovsg/formsg/commit/2e362e165b5fcd24f35c82450ab0ed7ab33e60b7))


### Dependencies

* **deps:** move react-dev-inspector to devDependencies (#10262) ([#10262](https://github.com/opengovsg/formsg/commit/34d7ac28c2b4b387aae3003b11a8558547a37b9a))


### Chores

* **ci:** pin all GitHub Actions to commit SHAs, add missing Dependabot ecosystems (#10245) ([#10245](https://github.com/opengovsg/formsg/commit/a99327670769b5a1cbc4ad45dfa9d7e4415a14fa))

## [9.46.3](https://github.com/opengovsg/formsg/compare/v9.46.2...v9.46.3) (2026-10-08)


### Dependencies

* **deps:** patch @serverless/dashboard-plugin for simple-git 4 (#10246) ([#10246](https://github.com/opengovsg/formsg/commit/e6de88da5619db440b6927345b481445813d0ed6))

## [9.46.2](https://github.com/opengovsg/formsg/compare/v9.46.1...v9.46.2) (2026-10-08)


### Dependencies

* **deps:** resolve open Dependabot alerts (2026-10 batch) (#10235) ([#10235](https://github.com/opengovsg/formsg/commit/1dffbeded12d12a089a800eec01a7de765879249))

## [9.46.1](https://github.com/opengovsg/formsg/compare/v9.46.0...v9.46.1) (2026-10-08)


### Bug Fixes

* **children:** select child records by position, not name (#10236) ([#10236](https://github.com/opengovsg/formsg/commit/d96c87fe6f4d200b09e643cddfd4b346b0ba2fde))
* **mrf:** check child type against the Child type answer (#10237) ([#10237](https://github.com/opengovsg/formsg/commit/b471cc40ab7fcf30c959125331b6699e080bfd2e))

## [9.46.0](https://github.com/opengovsg/formsg/compare/v9.45.1...v9.46.0) (2026-10-08)


### Features

* **auth:** remove sgID form login (#10210) ([#10210](https://github.com/opengovsg/formsg/commit/a4ee87f785b34af9a6cae0f2a2e2e7e7494832b2))

## [9.45.1](https://github.com/opengovsg/formsg/compare/v9.45.0...v9.45.1) (2026-10-07)


### Bug Fixes

* **docker:** copy patches/ before pnpm install (#10231) ([#10231](https://github.com/opengovsg/formsg/commit/f2c0708cf947bce28604f66a1cf192fae39eef53))

## [9.45.0](https://github.com/opengovsg/formsg/compare/v9.44.0...v9.45.0) (2026-10-07)


### Features

* **one-gov:** add Suite sidebar (#10222) ([#10222](https://github.com/opengovsg/formsg/commit/5d96d0ec4fa6fa3e2822b7b9cd97dc848dc475a2))
* **results:** show the results side nav bar and response drawer to every admin (#10168) ([#10168](https://github.com/opengovsg/formsg/commit/94e20c118d09956d9449699cee1b55136dfe4d09))


### CI

* **render:** create PR previews through the Render API (#10223) ([#10223](https://github.com/opengovsg/formsg/commit/40d194d8e6e1e628c8b6acf0115d8842bec4738c))
* **render:** only start or wake previews for users with write access (#10227) ([#10227](https://github.com/opengovsg/formsg/commit/43ac6b1a566f0719b5d29a29d333c25a46c81795))
* **render:** suspend idle previews and wake them on demand (#10225) ([#10225](https://github.com/opengovsg/formsg/commit/c652d8de7b5c870fa10dde70ff462442355f0b14))


### Dependencies

* **deps:** resolve high-severity Endor findings in basic-ftp and braces (#10213) ([#10213](https://github.com/opengovsg/formsg/commit/ccae5fc0360f9d41ff85770f2712412a9250cf78))

## [9.44.0](https://github.com/opengovsg/formsg/compare/v9.43.0...v9.44.0) (2026-10-06)


### Features

* **workflow-builder-redesign-and-logic:** add a field from any field picker without leaving the builder; copy changes and better placeholders (#10215) ([#10215](https://github.com/opengovsg/formsg/commit/43bec3d2af21a519aa90d08a1fc343e20a8eb0f8))


### Bug Fixes

* **results:** don't crash the responses table on a form with no workflow (#10220) ([#10220](https://github.com/opengovsg/formsg/commit/46db6a4a1385e7af5b3abc3ecea5112ba10194e2))


### Refactors

* **workflow:** remove the step draft stash (#10219) ([#10219](https://github.com/opengovsg/formsg/commit/ffbcaa03648939f5099bc07e0772e31597ed22f3))

## [9.43.0](https://github.com/opengovsg/formsg/compare/v9.42.0...v9.43.0) (2026-10-06)


### Features

* **sdk:** decrypt V4 webhook attachments with submission keys (#10188) ([#10188](https://github.com/opengovsg/formsg/commit/c07b45a97bee8b1909448b2f48a58fac35b4cb01))
* **webhooks:** add legacy storage-mode infobox for V4 rollout (#10218) ([#10218](https://github.com/opengovsg/formsg/commit/ccea0c1dcb5929fd4d2a3a13a4d302011db5c19a))
* **webhooks:** enable generic MRF V4 format selection (#10216) ([#10216](https://github.com/opengovsg/formsg/commit/e0ff7c863f6d45749feab8917d6bfc5a4ece3c58))
* **webhooks:** expose legacy opt-in for MRF admins (#10185) ([#10185](https://github.com/opengovsg/formsg/commit/942bcdf26ff6d7168c41bd7d54d9c2ad61205301))
* **webhooks:** include form field metadata in V4 payloads (#10207) ([#10207](https://github.com/opengovsg/formsg/commit/4841043f36e815f1543c7c08b9a2e5d2bb7a3dac))

## [9.42.0](https://github.com/opengovsg/formsg/compare/v9.41.0...v9.42.0) (2026-10-06)


### Features

* **admin-form:** per-step preview for MRF workflows (#10204) ([#10204](https://github.com/opengovsg/formsg/commit/e1a57d935cbadf3557e04dfc8c7f92d7fdc3f686))


### Bug Fixes

* **results:** size table rows to their cells so right columns paint (#10206) ([#10206](https://github.com/opengovsg/formsg/commit/1523394c25ea4dd8e50a4e5048484f3edc3cbe45))


### Builds

* **render:** add PR preview environments (#10193) ([#10193](https://github.com/opengovsg/formsg/commit/92c27ee9e1a3e3cd9478b727c301e0ad597b1e94))

## [9.41.0](https://github.com/opengovsg/formsg/compare/v9.40.1...v9.41.0) (2026-10-05)


### Features

* **flags:** scope frontend form targeting to admin form pages (#10187) ([#10187](https://github.com/opengovsg/formsg/commit/2bc4c85448f82af16180c5e7dc05447933c8343b))


### Bug Fixes

* **mrf:** preserve attachment checksums as hexadecimal (#10203) ([#10203](https://github.com/opengovsg/formsg/commit/25cddbb746d77a572d115050366d9fb780805a2a))

## [9.40.1](https://github.com/opengovsg/formsg/compare/v9.40.0...v9.40.1) (2026-10-01)


### Bug Fixes

* **submission:** project myInfoReadOnlyFields on combined MRF read paths (#10186) ([#10186](https://github.com/opengovsg/formsg/commit/0984f02092018fc9544effdfa99fe726dc143771))

## [9.40.0](https://github.com/opengovsg/formsg/compare/v9.39.2...v9.40.0) (2026-10-01)


### Features

* **submission:** flow payment data for pre-migration rows in MRF exports (4/4) (#9988) ([#9988](https://github.com/opengovsg/formsg/commit/4b70b035c058a040fb41c4a7f12f45e1d9027a1e))
* **submission:** list pre-migration encrypt rows in MRF dashboard metadata (3/4) (#9987) ([#9987](https://github.com/opengovsg/formsg/commit/077279adf6f5a7c680b1081b1e0d07395f5b5e40))
* **submission:** serve pre-migration encrypt submissions on the MRF individual response view (1/4) (#9929) ([#9929](https://github.com/opengovsg/formsg/commit/142cdca81bc9a325c62811a9eec2d00397b3e95a))
* **submission:** stream pre-migration encrypt rows in MRF exports (2/4) (#9930) ([#9930](https://github.com/opengovsg/formsg/commit/32e54614e2619a531044dbea68a5c12bcec3ffcd))


### Chores

* skip Chromatic for draft PRs (#10169) ([#10169](https://github.com/opengovsg/formsg/commit/279afe38b9bdf123be53f908580a40bb1fcf912f))

## [9.39.2](https://github.com/opengovsg/formsg/compare/v9.39.1...v9.39.2) (2026-09-30)

## [9.39.1](https://github.com/opengovsg/formsg/compare/v9.39.0...v9.39.1) (2026-09-30)


### Bug Fixes

* **results:** make V2 results tabs clickable, and tidy the count skeleton and feedback copy (#10167) ([#10167](https://github.com/opengovsg/formsg/commit/a5e465cf7d3cbd596f96f226d60da5feb63ac95c))
* refresh webhook and workflow conflict warnings across tabs (#10164) ([#10164](https://github.com/opengovsg/formsg/commit/b84223a07f9e3f278b16f87fa942ab68ffe47aae))

## [9.39.0](https://github.com/opengovsg/formsg/compare/v9.38.1...v9.39.0) (2026-09-30)


### Features

* **results:** cap a form at 5 saved views (#10155) ([#10155](https://github.com/opengovsg/formsg/commit/c964c35da04932aaf44d4b6e7da13a15fcd4985b))
* **results:** collapse the responses toolbar on narrow screens (#10139) ([#10139](https://github.com/opengovsg/formsg/commit/4efb65e025b7434f11d7f20c8cdde9d3cc1fabb3))
* **results:** confirm CSV downloads in a Download CSV modal (#10163) ([#10163](https://github.com/opengovsg/formsg/commit/401d24f61e7894623d78390952fab49709c4e530))
* **results:** let admins switch between the V1 and V2 results dashboards (#10165) ([#10165](https://github.com/opengovsg/formsg/commit/b0b5fdb272480403e3a9cd6e4435efa31a1f3721))
* **results:** replace Sort's native selects with FormSG dropdowns (#10159) ([#10159](https://github.com/opengovsg/formsg/commit/a4f592ee9861818ad717469de0503dd0b77d5ac3))
* **results:** show workflow columns only once a submission used the workflow (#10166) ([#10166](https://github.com/opengovsg/formsg/commit/5569056ea7b2b04ca72d89ed48b4338455041ee1))
* **results:** title the response drawer with its number and PDF button (#10152) ([#10152](https://github.com/opengovsg/formsg/commit/933f96efd98e50168cb5c893124441adad346ea8))


### Bug Fixes

* **results:** apply the date range and sort instantly, without closing their menus (#10156) ([#10156](https://github.com/opengovsg/formsg/commit/a37191e95b6b5223eb2283b498b08e66cdab6230))
* **results:** cap a saved view's name at 50 characters (#10154) ([#10154](https://github.com/opengovsg/formsg/commit/7c1b0537772c8ce065c5168575683e97abe76c47))
* **results:** colour the attachment download's Beta badge like Settings' (#10162) ([#10162](https://github.com/opengovsg/formsg/commit/6216dbd1169a21d168ecd8ad13771dec70f85e14))
* **results:** describe a signature cell as "Signature captured." (#10153) ([#10153](https://github.com/opengovsg/formsg/commit/5084a4d7cbdb78926104c16983881a39d8a37c06))
* **results:** keep the rows on screen while the metadata refetches (#10137) ([#10137](https://github.com/opengovsg/formsg/commit/279db152bf68736bfc6f0bcb1646728036c395be))
* **results:** pin Check all and Uncheck all to the Filter menu's foot (#10151) ([#10151](https://github.com/opengovsg/formsg/commit/1ac47571ff3d2de30b0b8d712ee237f0b4305e3d))
* **results:** show Save view only once something is applied (#10160) ([#10160](https://github.com/opengovsg/formsg/commit/261ab47d2a0273b1685e589ea49cb730ec874893))
* **results:** spell out the 10,000 response limit, and say when a view is capped (#10161) ([#10161](https://github.com/opengovsg/formsg/commit/71e55bd824fa8a5b87b558af1343cc9d48ff543b))


### Performance

* **results:** keep column resizing smooth with many rows loaded (#10158) ([#10158](https://github.com/opengovsg/formsg/commit/d655868682a7d9da08e46bd79362eff8c19fd129))

## [9.38.1](https://github.com/opengovsg/formsg/compare/v9.38.0...v9.38.1) (2026-09-30)


### Bug Fixes

* **frontend:** lazy-load pdf.js legacy build so old Safari can load forms (#10157) ([#10157](https://github.com/opengovsg/formsg/commit/73da877d7b7b041f558b84b55ba371283ec7c339))

## [9.38.0](https://github.com/opengovsg/formsg/compare/v9.37.0...v9.38.0) (2026-09-30)


### Features

* **webhooks:** explain workflow conflicts before saving (#10134) ([#10134](https://github.com/opengovsg/formsg/commit/75a262eac50df95f4d72d7982a7ca98fc2def6cf))


### Bug Fixes

* **shared:** use slice(-2) for UEN T-series 2-digit year so future years reject (#10026) ([#10026](https://github.com/opengovsg/formsg/commit/772739b93485f1beac3e793643ddf77758952815))


### Styles

* **shared:** fix prettier formatting in UEN validation (#10142) ([#10142](https://github.com/opengovsg/formsg/commit/0b36f6ca8477be622b926b9031824e4f6ce43f65))


### Dependencies

* **deps:** bump axios to 1.20.0 for CVE-2026-101898 (#10143) ([#10143](https://github.com/opengovsg/formsg/commit/bc39acd96c9cca7e5301b586f5b188d29bd9e1c0))

## [9.37.0](https://github.com/opengovsg/formsg/compare/v9.36.0...v9.37.0) (2026-09-29)


### Features

* **logging:** log the frontend client version on backend requests (#10136) ([#10136](https://github.com/opengovsg/formsg/commit/69b28b6a58d284fb14c9f98511dd7670cdf5e7b5))


### Bug Fixes

* **workspace:** make the legacy-form escape hatch a generic fallback (#10138) ([#10138](https://github.com/opengovsg/formsg/commit/12a875644b5e36c31390467b36d09bf5dc4bd78b))


### Dependencies

* **deps:** resolve three high-severity Endor findings in frontend deps (#10135) ([#10135](https://github.com/opengovsg/formsg/commit/b41f1b028472e9ada86fbe5f3d65f46aeeacf754))

## [9.36.0](https://github.com/opengovsg/formsg/compare/v9.35.1...v9.36.0) (2026-09-29)


### Features

* **webhooks:** deliver payment MRF V1 on confirmation (#10120) ([#10120](https://github.com/opengovsg/formsg/commit/dc703f390a5f6613fa1e6213967801b170dd2040))

## [9.35.1](https://github.com/opengovsg/formsg/compare/v9.35.0...v9.35.1) (2026-09-29)


### Bug Fixes

* **webhooks:** support Plumber staging and UAT environments (#10133) ([#10133](https://github.com/opengovsg/formsg/commit/5de58696881c2788ba5a00e29f46a71fcf2e1fbb))

## [9.35.0](https://github.com/opengovsg/formsg/compare/v9.34.0...v9.35.0) (2026-09-29)


### Features

* **results:** add the saved views shell above the responses toolbar (#10114) ([#10114](https://github.com/opengovsg/formsg/commit/c1a009834f356c6896dcf5407ae837f8a1453d2d))
* **results:** apply the table's view to the CSV export (#10126) ([#10126](https://github.com/opengovsg/formsg/commit/a01cd5a623990508d3ee69b60c939149d38a03fe))
* **results:** delete a saved view from its tab (#10121) ([#10121](https://github.com/opengovsg/formsg/commit/c98660e777bdc4600605b48363047069c5850ba1))
* **results:** export only the responses in the current view (#10104) ([#10104](https://github.com/opengovsg/formsg/commit/cff3c2b09d802659b73e2d134dafc184c8541e3d))
* **results:** filter responses by date range from the Filter menu (#10102) ([#10102](https://github.com/opengovsg/formsg/commit/f80c451b59ee6de6c62ae6b43c35befd1ee71b35))
* **results:** load every response up front and render a window of them (#10098) ([#10098](https://github.com/opengovsg/formsg/commit/22eb3bfe718fc6bf2839fc1397c9342dd6459fb9))
* **results:** persist saved views on the form (#10122) ([#10122](https://github.com/opengovsg/formsg/commit/0fc65753e667d622b7cc3eda8f27f0587517bb30))
* **results:** say when only the most recent responses are shown (#10123) ([#10123](https://github.com/opengovsg/formsg/commit/246fdf67d670d9b186ee6f3944348dc8d9f6204d))
* **results:** sort the responses table from a Sort dropdown (#10103) ([#10103](https://github.com/opengovsg/formsg/commit/74e2ab2d8625164fbf09ab80eb84fd4b66c45fbf))
* **results:** virtualize the responses table columns (#10127) ([#10127](https://github.com/opengovsg/formsg/commit/f431f099b9baeb291353a85c8e715171e09db536))


### Bug Fixes

* **results:** hide empty workflow rows and describe payload cells (#10124) ([#10124](https://github.com/opengovsg/formsg/commit/0cf2850c8ca711923546847cca6fa32bbbe14162))
* **results:** view feedback and fixed-height table rows (#10132) ([#10132](https://github.com/opengovsg/formsg/commit/d5a855f52632d5f45fe7a2892b3d5f46d32ca1b3))


### Dependencies

* **deps:** drop @faker-js/faker to close high-severity advisory (#10129) ([#10129](https://github.com/opengovsg/formsg/commit/a3a9847c459730217b53195156af4faf62495b18))

## [9.34.0](https://github.com/opengovsg/formsg/compare/v9.33.3...v9.34.0) (2026-09-29)


### Features

* **dashboards:** move results navigation to a vertical side rail (#10085) ([#10085](https://github.com/opengovsg/formsg/commit/ea3f01b12bd66bd25ed912e94df41c213d248b5d))
* **mrf:** deliver form-key attachment copies on the V1 webhook (#10090) ([#10090](https://github.com/opengovsg/formsg/commit/397c79c3488582859459e8451fddbcdf03514e6f))
* **results:** give the responses table its own toolbar row (#10095) ([#10095](https://github.com/opengovsg/formsg/commit/e66a57e2928141511c3de13c9c97ada4d292ef44))
* **results:** hide and show columns from the toolbar (#10096) ([#10096](https://github.com/opengovsg/formsg/commit/386a7df25d6ea1bdb201373c0b769cb67d893f79))
* **results:** infinite scroll on the responses table (#10091) ([#10091](https://github.com/opengovsg/formsg/commit/13398f1e4d6c0b56cf21552a62c781542149b21d))
* **results:** open a response in a side drawer (#10094) ([#10094](https://github.com/opengovsg/formsg/commit/eb5e8c6c623a184ebd7217f3240f1d558a053572))
* **results:** search the responses table across chosen columns (#10097) ([#10097](https://github.com/opengovsg/formsg/commit/642dd43a3336215774d1a4f1bc40c0101b7253da))
* **results:** show every form field as a column on the responses table (#10092) ([#10092](https://github.com/opengovsg/formsg/commit/fe7c392241464abe462bc6bffa1d0e3576a91a6c))


### Bug Fixes

* **results:** mobile layout pass on the side rail and charts grid (#10087) ([#10087](https://github.com/opengovsg/formsg/commit/2f909487e074ab859029210f88f0065504854dfc))
* **webhooks:** replay V1 retries from frozen snapshots (#10100) ([#10100](https://github.com/opengovsg/formsg/commit/e30958a1e40a2d6e5b9ca110ce575966c88ef467))


### Tests

* prevent workflow hover tests from opening real sockets (#10130) ([#10130](https://github.com/opengovsg/formsg/commit/e6690727f60033ad2f3130e6b96a62fd97dc99cd))

## [9.33.3](https://github.com/opengovsg/formsg/compare/v9.33.2...v9.33.3) (2026-09-28)


### Bug Fixes

* **webhooks:** reject non-Plumber URLs on multi-step MRF (#10112) ([#10112](https://github.com/opengovsg/formsg/commit/816158ea0ed1bbebe236b307379a9d80a0afdb7c))

## [9.33.2](https://github.com/opengovsg/formsg/compare/v9.33.1...v9.33.2) (2026-09-28)


### Chores

* **myinfo:** copy MyInfo person types and drop myinfo-gov-client (#10116) ([#10116](https://github.com/opengovsg/formsg/commit/e715fdc00cb8a2186112f0b0842d13d1f2af4337))
* **myinfo:** deprecate MyInfo v3 and run FAPI v5 only (#10027) ([#10027](https://github.com/opengovsg/formsg/commit/3138c412e586ea83f892a48745f7f856aac155cb))

## [9.33.1](https://github.com/opengovsg/formsg/compare/v9.33.0...v9.33.1) (2026-09-28)


### Bug Fixes

* **mail:** align scheduled-closure email with other admin emails (#10115) ([#10115](https://github.com/opengovsg/formsg/commit/72a9d0c93307281af154513dd37fdce27babc100))
* **scheduled-closure:** reword around response deadline and show it in form header (#10105) ([#10105](https://github.com/opengovsg/formsg/commit/249708b6c031f2881f8708c18ea50bbb9129fc4b))
* **settings:** save the deadline date the admin can see (#10119) ([#10119](https://github.com/opengovsg/formsg/commit/4d98be5096db78412b1159ccd2d9ee1261f88544))
* **submission:** return payment data for multirespondent individual responses, csv and dashboard columns (#10113) ([#10113](https://github.com/opengovsg/formsg/commit/29fc9b47eefd4a4bb0d4526166ce500b6445d395))
* **workflow:** copy and consistency fixes for the builder redesign (#10106) ([#10106](https://github.com/opengovsg/formsg/commit/d3fb480a823aa635653abe955adf343eab8c3e78))

## [9.33.0](https://github.com/opengovsg/formsg/compare/v9.32.1...v9.33.0) (2026-09-28)


### Features

* **webhooks:** deliver storage-compatible verified content (#10089) ([#10089](https://github.com/opengovsg/formsg/commit/6ab0862b00790e0d8f9af5e4ff90c98309456a9d))


### Bug Fixes

* **myinfo:** field drawer copy — Singpass link, respondent wording, Child records (#10107) ([#10107](https://github.com/opengovsg/formsg/commit/e2c52225f315f175d3ed0e8e469d24f388fd2f8a))


### Chores

* **myinfo:** always use FAPI for MyInfo login (#10109) ([#10109](https://github.com/opengovsg/formsg/commit/c526e4733976d6ee343adb95482a99af06d2ed17))
* **spcp:** always use PKCE for Singpass/Corppass OIDC login (#10110) ([#10110](https://github.com/opengovsg/formsg/commit/05d4f3caadd29e81ae4301f853096f68cec012d2))

## [9.32.1](https://github.com/opengovsg/formsg/compare/v9.32.0...v9.32.1) (2026-09-25)


### Dependencies

* **deps:** update some dependencies (#10108) ([#10108](https://github.com/opengovsg/formsg/commit/fe83614d5a2ddfa839e5f2fd55d2b325d62eb220))

## [9.32.0](https://github.com/opengovsg/formsg/compare/v9.31.0...v9.32.0) (2026-09-24)


### Features

* **myinfo:** add child type sub-field behind a sponsored children flag (#10082) ([#10082](https://github.com/opengovsg/formsg/commit/8b561cb1e91b1495f754ddedf360e79dd5655324))
* **myinfo:** fetch sponsored children alongside birth records (#10081) ([#10081](https://github.com/opengovsg/formsg/commit/cddcbf0a60b76efe53b211b6614059acf7587f8d))


### Bug Fixes

* **myinfo:** align children sub-field labels and rename child type to record type (#10099) ([#10099](https://github.com/opengovsg/formsg/commit/196fb908ff8b699cf8dfbac2a6a5948ea3875b03))

## [9.31.0](https://github.com/opengovsg/formsg/compare/v9.30.2...v9.31.0) (2026-09-24)


### Features

* **mrf:** add the webhookFormat setting (#9994) ([#9994](https://github.com/opengovsg/formsg/commit/6dff23ef62b65a505fd5e7dddc263682184b21dd))
* **mrf:** deliver V1 content to a generic single-step MRF form (#9975) (#10018) ([#9975](https://github.com/opengovsg/formsg/commit/d7460ad0a75f06cf4cde52c9e4b197c94adbfbad))
* **mrf:** gate the V1 webhook on at-most-one workflow step (#9975) (#10073) ([#9975](https://github.com/opengovsg/formsg/commit/72495e1630042b72165b00b23dad919ae60d598b))
* **mrf:** produce the storage-shaped V1 copy and its payload type (#9975) (#10075) ([#9975](https://github.com/opengovsg/formsg/commit/cb969e81ba1bdb12b84c0aa5c42709481f4a2daa))
* **mrf:** reproduce storage mode's [Myinfo] question prefix (#9975) (#10074) ([#9975](https://github.com/opengovsg/formsg/commit/0c91b8ff9f3e9872c1c046581954ca59e228cf34))

## [9.30.2](https://github.com/opengovsg/formsg/compare/v9.30.1...v9.30.2) (2026-09-23)


### Bug Fixes

* add plumber copy message for webhooks enabled but linked to plumber (#10086) ([#10086](https://github.com/opengovsg/formsg/commit/60d55464ef92478ab2be9d687d16a6e8c8838111))

## [9.30.1](https://github.com/opengovsg/formsg/compare/v9.30.0...v9.30.1) (2026-09-23)


### Bug Fixes

* **mrf:** carry forward server-owned provenance on non-editable fields (#10080) ([#10080](https://github.com/opengovsg/formsg/commit/cc0cb7d004c9fd7cd7ca4cb63b6de371355852ca))
* **myinfo:** update Singpass FAQ link (#10084) ([#10084](https://github.com/opengovsg/formsg/commit/57498563c622cfca278457eb370083ae17723bca))

## [9.30.0](https://github.com/opengovsg/formsg/compare/v9.29.0...v9.30.0) (2026-09-21)


### Features

* **workflow:** block opening a form when approval has no field (#10069) ([#10069](https://github.com/opengovsg/formsg/commit/a3248ba53cc9b72f50c43096978009a8045cb62f))
* **workflow:** log guided mode workflow mutations (#10078) ([#10078](https://github.com/opengovsg/formsg/commit/37881c48caf250cedce38b040564aebc874f0195))
* **workflow:** record whether a workflow ever used guided mode (#10072) ([#10072](https://github.com/opengovsg/formsg/commit/48b704ef188bd44d06c25cbe024ea3ea3e387a2e))


### Chores

* **workflow:** say guided setup can be toggled back on (#10070) ([#10070](https://github.com/opengovsg/formsg/commit/a4a64e9bdbcc2bf018a6e42c595d8746bc3574d5))

## [9.29.0](https://github.com/opengovsg/formsg/compare/v9.28.0...v9.29.0) (2026-09-21)


### Features

* **mrf-children:** allow Children field on MRF behind flags (2/7) (#10002) ([#10002](https://github.com/opengovsg/formsg/commit/86bab551a84e43a8f9b3122c772ebddef6052dc8))
* **mrf-children:** include Children answers in admin responses and CSV export (6/7) (#10006) ([#10006](https://github.com/opengovsg/formsg/commit/b5c303abb1b00ffd039dc3e38f35476cb429f549))
* **mrf-children:** read-only carry-forward for steps 2+ (3/7) (#10003) ([#10003](https://github.com/opengovsg/formsg/commit/429ca8c95cc8c7b0c14880c16f3e55d8999df5a9))
* **mrf-children:** render Children answers in MRF emails and PDF (5/7) (#10005) ([#10005](https://github.com/opengovsg/formsg/commit/bba4fb300f00d70b3b25eb8caa2d1892d856edaa))
* **mrf-children:** verify Children answers against MyInfo hashes (4/7) (#10004) ([#10004](https://github.com/opengovsg/formsg/commit/60d8543464cd03fb41c0d0da9af65f0ba6098a09))


### Bug Fixes

* **mrf:** verify MyInfo hashes on step-1 MRF submissions (#10001) ([#10001](https://github.com/opengovsg/formsg/commit/d3d1f554945535ab8e3d750a6543fa62c4360bd3))
* **workflow:** always save step 1 as static to unwedge legacy dynamic first steps (#10051) ([#10051](https://github.com/opengovsg/formsg/commit/ad9434c890deb7e6e78d253804d17ef2ffed85e3))

## [9.28.0](https://github.com/opengovsg/formsg/compare/v9.27.0...v9.28.0) (2026-09-18)


### Features

* **workflow:** land the workflow polish stack onto develop (#10029-#10057) (#10067) ([#10029](https://github.com/opengovsg/formsg/commit/a061792c08cf67c042e49bf9ae69e0cf111a57dd))

## [9.27.0](https://github.com/opengovsg/formsg/compare/v9.26.0...v9.27.0) (2026-09-18)


### Features

* **config:** require SUBMISSION_HISTORY_V1_S3_BUCKET at start-up (#10055) ([#10055](https://github.com/opengovsg/formsg/commit/1d8a8e6a59abf80704e960f01d9b7b1989e4f466))
* **security:** add lock for wiz to inventory our deps for SBOM (#10059) ([#10059](https://github.com/opengovsg/formsg/commit/276ade3a8ed147fadd8d598b6acc90be3dba8c81))


### Refactors

* **webhook:** use shared function for webhook consumer (#10056) ([#10056](https://github.com/opengovsg/formsg/commit/93e13cd2cb952ac907dbff2a1fd2158dc5758d4d))

## [9.26.0](https://github.com/opengovsg/formsg/compare/v9.25.1...v9.26.0) (2026-09-17)


### Features

* **shared:** byte-parity V4->V1 flatten in the shared package (#9984) (#9993) ([#9984](https://github.com/opengovsg/formsg/commit/85470e7a7d99eb69afbe3c3820b0ff73747a79d3))
* swap admin response v4 -> v1 mapping to shared flatten (#10052) ([#10052](https://github.com/opengovsg/formsg/commit/34af5f2815be0f2129f08db96f60a15d26f9836b))


### Bug Fixes

* **submission:** distinguish replayed submissions from invalid file keys (#10048) ([#10048](https://github.com/opengovsg/formsg/commit/f3aa1b9c8bb80e8a29501250723bf1897e924e92))

## [9.25.1](https://github.com/opengovsg/formsg/compare/v9.25.0...v9.25.1) (2026-09-17)


### Refactors

* **shared:** hoist the storage-mode response value rules and validateResponses (#9974) (#9989) ([#9974](https://github.com/opengovsg/formsg/commit/6bb62251bd6067a91d9bbe7e7d6eebfdbccd8836))

## [9.25.0](https://github.com/opengovsg/formsg/compare/v9.24.0...v9.25.0) (2026-09-16)


### Features

* **workflow:** apply FRM-2503's surface conventions to the step cards (#10023) ([#10023](https://github.com/opengovsg/formsg/commit/c14bada9f291e843e45875e6b0f68e5bff09e905))


### Bug Fixes

* **create:** stack the collapse toggle under Help instead of over it (#10022) ([#10022](https://github.com/opengovsg/formsg/commit/83856112fa6f3f0329531430f094e4f46f51d331))
* **workspace:** mock an empty form list in the Empty dashboard stories (#10024) ([#10024](https://github.com/opengovsg/formsg/commit/22c504d8e57e84b223a6a44feac3eae35c1999ff))
* **yes-no-field:** clear stuck pressed state on mouseup off the option (#9971) ([#9971](https://github.com/opengovsg/formsg/commit/979c61430b06f83df8ab408e432c821cdca294cf))

## [9.24.0](https://github.com/opengovsg/formsg/compare/v9.23.0...v9.24.0) (2026-09-16)


### Features

* **auth-one:** replace sso.gov.sg login with one.gov.sg (#9902) ([#9902](https://github.com/opengovsg/formsg/commit/b2314a8dd9687a6ad45d7d9433c43eadf6cab066))

## [9.23.0](https://github.com/opengovsg/formsg/compare/v9.22.4...v9.23.0) (2026-09-15)


### Features

* **create:** let the sidebar rail be collapsed on mobile (#10009) ([#10009](https://github.com/opengovsg/formsg/commit/815e9c6529b226b81d42c23736e4b2779211b3ec))


### Bug Fixes

* **settings:** beta badge placement and closing date copy (#10011) ([#10011](https://github.com/opengovsg/formsg/commit/44a9cec3e36acd2cf8988c528143ec7c21e95690))
* **toast:** centre the top toast on desktop (#9999) ([#9999](https://github.com/opengovsg/formsg/commit/b629d07bb19c1a9d0e18537a55bce4ccc2b8ff9f))
* **workflow:** gate workflow deletion on the redesign flag (#10017) ([#10017](https://github.com/opengovsg/formsg/commit/6348a14413f99216110156c45051605e74317311))
* **workflow:** make the workflow builder usable on a phone (#10008) ([#10008](https://github.com/opengovsg/formsg/commit/32c673a41fbc5846f86794e8192c1bfb3df9b234))
* **workflow:** render the delete-workflow modal stories (#10021) ([#10021](https://github.com/opengovsg/formsg/commit/e089bffacb0e5dd1164ac4765e8135835ae5799c))

## [9.22.4](https://github.com/opengovsg/formsg/compare/v9.22.3...v9.22.4) (2026-09-15)


### Dependencies

* **deps:** patch 40+ vulnerable dependencies (2026-09 Dependabot batch) (#10007) ([#10007](https://github.com/opengovsg/formsg/commit/09b5080055642914eb46e556f89c49796e5a7ce2))

## [9.22.3](https://github.com/opengovsg/formsg/compare/v9.22.2...v9.22.3) (2026-09-15)


### Bug Fixes

* **fapi logs:** add myinfo errors into logger.error (#10013) ([#10013](https://github.com/opengovsg/formsg/commit/33609acc9afce219255fbcb5630b82a4daef9a39))
* correlate errors and logs and handle fapi error fallthrough (#10015) ([#10015](https://github.com/opengovsg/formsg/commit/ed35cced7ee83fa1f50cf3d9181d139a14a9209f))


### Chores

* **myinfo:** add logging for MyInfo FAPI login and userinfo requests (#10012) ([#10012](https://github.com/opengovsg/formsg/commit/48b0797a46d846c734fd047dc74c99bb16b68268))

## [9.22.2](https://github.com/opengovsg/formsg/compare/v9.22.1...v9.22.2) (2026-09-14)


### Bug Fixes

* **workflow:** copy, approval-toggle color, beta badge, and completion-email card fixes (1/5-5/5) (#9997) ([#9997](https://github.com/opengovsg/formsg/commit/c4921b786006266b1cde243470f4f55280a4ae3a))

## [9.22.1](https://github.com/opengovsg/formsg/compare/v9.22.0...v9.22.1) (2026-09-11)


### Bug Fixes

* **workflow:** evaluate the deletion flag with the admin's email (#9998) ([#9998](https://github.com/opengovsg/formsg/commit/afe68943b8312107cddf055b3faeaef869849a2a))

## [9.22.0](https://github.com/opengovsg/formsg/compare/v9.21.0...v9.22.0) (2026-09-11)


### Features

* deploy scheduled form closure lambda (5/8) (#9881) ([#9881](https://github.com/opengovsg/formsg/commit/f9bec35ef8d6a4a490911f4499cd6c56e03f96ef))
* enforce scheduled form closure (3/8) (#9879) ([#9879](https://github.com/opengovsg/formsg/commit/8bee1e8180dfe51a72b20d195f3172941baca8fc))
* scheduled form closure admin ui (2/8) (#9878) ([#9878](https://github.com/opengovsg/formsg/commit/8181ab80317f9f96c5cd41e2ce69c444a5bb8ef2))
* scheduled form closure schema (1/8) (#9877) ([#9877](https://github.com/opengovsg/formsg/commit/60d386600f7d38772b17afe022e923fd7d317bcd))
* scheduled form closure sweep (4/8) (#9880) ([#9880](https://github.com/opengovsg/formsg/commit/32d25daac8275833958586e46d5d20e3e22d4b83))
* style the scheduled closure notification email (7/8) (#9906) ([#9906](https://github.com/opengovsg/formsg/commit/4ac134c01ab24e554058965e7b7573f2b2f8e985))


### Bug Fixes

* 12-hour expiry time input and next-day default (6/8) (#9905) ([#9905](https://github.com/opengovsg/formsg/commit/9a7acdc61daa27b2c85f8824f52e6bf1de1318ae))
* scheduled form closure v1.1 copy and beta badge (8/8) (#9918) ([#9918](https://github.com/opengovsg/formsg/commit/ea4577f9cd6c3d6ea27d5daa529649999d7a2da7))

## [9.21.0](https://github.com/opengovsg/formsg/compare/v9.20.0...v9.21.0) (2026-09-10)


### Features

* **workflow:** add the delete-workflow modal (2/5) (#9908) ([#9908](https://github.com/opengovsg/formsg/commit/949061c13c1d2a766def030ddaea73a822b72157))
* **workflow:** delete a workflow, and refuse while the form is open (1/5, backend) (#9907) ([#9907](https://github.com/opengovsg/formsg/commit/81a56381f99f607c5e7b6437dfc66083b1b18aa0))
* **workflow:** delete workflow design polish (4/5) (#9917) ([#9917](https://github.com/opengovsg/formsg/commit/3dda30beb46d00eb8c131ac41a6d668f9e3043d3))
* **workflow:** give step 1 and the workflow card a delete button (3/5) (#9909) ([#9909](https://github.com/opengovsg/formsg/commit/b357d7dfb414e31e537da742e0c3fb8a6fd4a42a))


### Bug Fixes

* **workflow:** rest delete-modal focus on the dialog, not a button (5/5) (#9933) ([#9933](https://github.com/opengovsg/formsg/commit/fecba687a1170d486d91897c6afa1ba2b2d0354b))


### Tests

* **workflow:** give the intro screen tests a localStorage to write to (#9996) ([#9996](https://github.com/opengovsg/formsg/commit/49946f2be600b498361de6e7ec2ea61c5f5eb32f))

## [9.20.0](https://github.com/opengovsg/formsg/compare/v9.19.0...v9.20.0) (2026-09-10)


### Features

* **myinfo:** add MyInfo FAPI 2.0 config and key plumbing (#9924) ([#9924](https://github.com/opengovsg/formsg/commit/89b0fe5cd845b02acddbfbb85dedeb71e0b20294))
* **myinfo:** expose FAPI 2.0 login route (#9926) ([#9926](https://github.com/opengovsg/formsg/commit/a6f415ffc3df8a5c0194c8dc72fa3128b4b13f4b))
* **myinfo:** implement MyInfo FAPI 2.0 client and login flow (#9925) ([#9925](https://github.com/opengovsg/formsg/commit/087a42169480aaced2ef1a8cf6f4159a85fd5499))
* **myinfo:** migrate MyInfo login to FAPI 2.0 flow (#9927) ([#9927](https://github.com/opengovsg/formsg/commit/d46058b1608fda7cddf0f976159b31c55f739772))


### Bug Fixes

* **myinfo:** close FAPI review gaps (session race, cookie cleanup, logging) (#9995) ([#9995](https://github.com/opengovsg/formsg/commit/bf00795048903ca8c0cea9d442d25d6f15f311b0))
* **myinfo:** redirect stale form tabs after MyInfo auth and clear stale FAPI cookies (#9986) ([#9986](https://github.com/opengovsg/formsg/commit/0a80ab9513483dcd9c187a29300522648f02f417))


### Chores

* **myinfo:** bump mockpass to 4.7.1 (#9923) ([#9923](https://github.com/opengovsg/formsg/commit/b59d71780dc63fb7076ba229bb8bc89ec8d87afe))

## [9.19.0](https://github.com/opengovsg/formsg/compare/v9.18.1...v9.19.0) (2026-09-10)


### Features

* **workflow-builder-redesign:** actionable empty states for field pickers (#9911) ([#9911](https://github.com/opengovsg/formsg/commit/d726ab0c145f34371701b5ed0ca9789a37636404))
* **workflow-builder-redesign:** save half-built steps, gate publishing on a runnable workflow (#9856) ([#9856](https://github.com/opengovsg/formsg/commit/fd580ffdff3d6dcf1a560c07b6df2b3dc03b118c))
* **workflow-builder-redesign:** stage a field creation across tabs (#9959) ([#9959](https://github.com/opengovsg/formsg/commit/c343990e6d5b56145a742a960567e38255084eb7))


### Bug Fixes

* **workflow:** remember whether an admin builds in guided mode (#9991) ([#9991](https://github.com/opengovsg/formsg/commit/a493df308df6dd957567e2b18c94f0e264a57413))


### Refactors

* **mrf:** retire the mrf-step-write-token flag (prefactor) (#9990) ([#9990](https://github.com/opengovsg/formsg/commit/f3238158d3671d50891702278b0fe064a1988e9b))

## [9.18.1](https://github.com/opengovsg/formsg/compare/v9.18.0...v9.18.1) (2026-09-09)


### Bug Fixes

* use _id which is defined for generating hashedSubmitterId (#9985) ([#9985](https://github.com/opengovsg/formsg/commit/a00bbe802d440c4b5b66f9f783445fb3684aa2f9))

## [9.18.0](https://github.com/opengovsg/formsg/compare/v9.17.1...v9.18.0) (2026-09-09)


### Features

* **workflow:** add the guided setup welcome card (4/7) (#9967) ([#9967](https://github.com/opengovsg/formsg/commit/d07dd53e9f80d5d31ad746406db7dca0d099f761))
* **workflow:** let an admin turn guided mode off (6/7) (#9969) ([#9969](https://github.com/opengovsg/formsg/commit/45b99c05d98d97e7785fe23b1e5ab1ca30d096b2))
* **workflow:** report a finished step under its card (2/7) (#9957) ([#9957](https://github.com/opengovsg/formsg/commit/b996edc478205c2625b150a685e20aa1753366ce))
* **workflow:** reveal a step one decision at a time (1/7) (#9956) ([#9956](https://github.com/opengovsg/formsg/commit/79a51ec936f7a4603eb226b03eac65d81f822e8e))
* **workflow:** rewrite the workflow tab intro screen (3/7) (#9963) ([#9963](https://github.com/opengovsg/formsg/commit/bd0f6ae3f725e776f78e52f9454ee6e57fc883bf))
* **workflow:** show the welcome card once per admin (5/7) (#9968) ([#9968](https://github.com/opengovsg/formsg/commit/72db2c9a396457b5a383d2db77091dacdd0a090c))


### Bug Fixes

* **workflow:** centre the workflow view against the viewport (7/7) (#9970) ([#9970](https://github.com/opengovsg/formsg/commit/64a0ec1e31c3c182bc194e3452ce836659de8889))

## [9.17.1](https://github.com/opengovsg/formsg/compare/v9.17.0...v9.17.1) (2026-09-08)


### Bug Fixes

* **logging:** redact Authorization header from access logs (#9964) ([#9964](https://github.com/opengovsg/formsg/commit/9c65bec89e95a3237a0a7d34587c6c30655b0723))

## [9.17.0](https://github.com/opengovsg/formsg/compare/v9.16.0...v9.17.0) (2026-09-07)


### Features

* **workflow-builder-redesign:** person-framed approval control (#9850) ([#9850](https://github.com/opengovsg/formsg/commit/0083007c73ba45075b9f1d06afef6363bd2d6a3d))
* **workflow:** add the five completion moments' copy (2/3) (#9941) ([#9941](https://github.com/opengovsg/formsg/commit/941280d570bb40b51e26322714647b7ec1d73ef2))
* **workflow:** add the PeekCard component (1/3) (#9940) ([#9940](https://github.com/opengovsg/formsg/commit/1757be6bcda37601babab128e8ad4a6c77f1d5ad))
* **workflow:** add the Spotlight wrapper (1/2) (#9945) ([#9945](https://github.com/opengovsg/formsg/commit/b5422b8a2f115c50bcd9e0ca6860988f29627fb4))
* **workflow:** decide when the spotlight applies (2/2) (#9946) ([#9946](https://github.com/opengovsg/formsg/commit/5bdc82d7b9eba72918938847830a485863d6c912))
* **workflow:** wire the peek card to its five moments (3/3) (#9942) ([#9942](https://github.com/opengovsg/formsg/commit/b525a4588617684822c2011e02c4fb8dffb64a55))


### Bug Fixes

* **theme:** add pointer cursor to Radio option hover (#9953) ([#9953](https://github.com/opengovsg/formsg/commit/366607ae9fed37580a328a01df765cb8418e4d9f))


### Tests

* **storybook:** repair the three interaction tests TurboSnap re-enabled (#9952) ([#9952](https://github.com/opengovsg/formsg/commit/9a43c3ee5a0a8c9eef0d42a97b6a75f4d4bdc608))

## [9.16.0](https://github.com/opengovsg/formsg/compare/v9.15.2...v9.16.0) (2026-09-03)


### Features

* **workflow:** completion email card, editable (3/3) (#9874) ([#9874](https://github.com/opengovsg/formsg/commit/020af39399ae051f6b8da26361dfbf4bca0e51f1))
* **workflow:** completion email card, read-only (2/3) (#9873) ([#9873](https://github.com/opengovsg/formsg/commit/60fcee9003dda3e194101fbb3aa1d757260cf043))
* **workspace:** rework form-origin question into two-question flow (FRM-2572) (#9852) ([#9852](https://github.com/opengovsg/formsg/commit/fcf0df93f0da07dc00ca3e87ad3b17d61acf9971))
* mrf payments admin surfaces (2/4) (#9798) ([#9798](https://github.com/opengovsg/formsg/commit/ec0d1a15ff3959185fe54bd19fec3421c32a3891))
* mrf payments hardening (4/4) (#9800) ([#9800](https://github.com/opengovsg/formsg/commit/52d3b8058e3906b4aa6941d583f86096de339fe1))
* mrf payments respondent flow (3/4) (#9799) ([#9799](https://github.com/opengovsg/formsg/commit/bf5db8ebf19fa32b4068fa1522989ca90cf1d3de))
* mrf payments schema changes (1/4) (#9797) ([#9797](https://github.com/opengovsg/formsg/commit/3ce7aa4a9515abda71ab4906738a6fcb51838d90))


### Bug Fixes

* **ci:** correct TurboSnap's untraced globs so tracing works at all (#9950) ([#9950](https://github.com/opengovsg/formsg/commit/d2124b18b5fc5b3949d8c6f6ac0f755a5c29b2b3))
* add factory mocks to prevent unlimited retries against localhost (#9913) ([#9913](https://github.com/opengovsg/formsg/commit/e18536654ae5fd38edd30a0c632fa9b121206893))


### Tests

* **workspace:** assert Q1's own required message in the origin story (#9948) ([#9948](https://github.com/opengovsg/formsg/commit/cb41c600487ff994689ac22f4c472b0ffd18dff1))


### Chores

* drop domain docs merged by accident in #9852 (#9949) ([#9852](https://github.com/opengovsg/formsg/commit/360be6173607778a5abec136050e2cb5bd63140c))


### Refactors

* **mrf-email:** extract the MRF completion email field group (1/3) (#9872) ([#9872](https://github.com/opengovsg/formsg/commit/40426be3a34d3c4eed57706eeec676a94277f45c))

## [9.15.2](https://github.com/opengovsg/formsg/compare/v9.15.1...v9.15.2) (2026-09-01)


### Bug Fixes

* inject gb attributes earlier the controller chain (#9914) ([#9914](https://github.com/opengovsg/formsg/commit/b3aa46909b9c8140011107c6507112995768bde8))


### Chores

* **logging:** redact client assertion and OAuth exchange codes from logs (#9896) ([#9896](https://github.com/opengovsg/formsg/commit/0aab7ae88ff7fab3f6c705411b2930268735a470))

## [9.15.1](https://github.com/opengovsg/formsg/compare/v9.15.0...v9.15.1) (2026-08-31)


### Bug Fixes

* **design-drawer:** stop form title from autosaving before Save design (#9894) ([#9894](https://github.com/opengovsg/formsg/commit/100742d2de5ff3eecbabbc00315e00708a4e4c7f))
* **responses:** put response metadata back on the type scale (#9904) ([#9904](https://github.com/opengovsg/formsg/commit/c5234339d3cadf82ae9d44bb23e0c34fe6d8719a))

## [9.15.0](https://github.com/opengovsg/formsg/compare/v9.14.0...v9.15.0) (2026-08-27)


### Features

* **spcp:** add PKCE to Singpass/Corppass OIDC login (#9892) ([#9892](https://github.com/opengovsg/formsg/commit/b25dc6bc90375294ade33091ce8d287a1baec6a7))

## [9.14.0](https://github.com/opengovsg/formsg/compare/v9.13.0...v9.14.0) (2026-08-27)


### Features

* **children:** remove Secondary Race and Allow-Multiple from the v1 children field (v2.0) (#9794) ([#9794](https://github.com/opengovsg/formsg/commit/c7e870163512fb96e18f0de32f14297cb9e1c9a6))

## [9.13.0](https://github.com/opengovsg/formsg/compare/v9.12.0...v9.13.0) (2026-08-27)


### Features

* **mrf:** enqueue a snapshot-naming retry where a snapshot exists (#9866) ([#9866](https://github.com/opengovsg/formsg/commit/9429cfca489b31e3b28c21e04734f73c4a77d945))
* **mrf:** make a step's snapshot readable and its read failures legible (#9863) ([#9863](https://github.com/opengovsg/formsg/commit/f93c9758fb81eaf7da68689e3d7295d3c89aa41d))
* **mrf:** replay the failed step's snapshot on webhook retry (#9865) ([#9865](https://github.com/opengovsg/formsg/commit/6c3c0e3bf580d2efc6bb3f76cd733602b7718ac2))
* **webhook:** version the retry queue message to name its step (#9864) ([#9864](https://github.com/opengovsg/formsg/commit/7b6a958b0215076c8982f7cc0ff786b0b2e9f7f4))


### Refactors

* **mrf:** ready the payload policy and reconstruction for replay (#9862) ([#9862](https://github.com/opengovsg/formsg/commit/ba2b247b776319a9fbca9ce89ac6cfa47fdd4b34))

## [9.12.0](https://github.com/opengovsg/formsg/compare/v9.11.1...v9.12.0) (2026-08-25)


### Features

* **auth-wogad:** accept a PKCE code verifier at /verify (#9888) ([#9888](https://github.com/opengovsg/formsg/commit/99cb6130572e22db48dbcd7fd154cb095ef32ddc))
* **auth-wogad:** issue an S256 PKCE challenge at /authUrl (#9889) ([#9889](https://github.com/opengovsg/formsg/commit/2c6382021dbff1cc5b5da0969dba322857d08fe1))


### Bug Fixes

* **public-form:** thread form colorScheme to issue feedback modal buttons (#9887) ([#9887](https://github.com/opengovsg/formsg/commit/17fbfde6b02d10d06358fbe20889359a8276e598))


### Chores

* remove unused commented out import (#9870) ([#9870](https://github.com/opengovsg/formsg/commit/f13af8f375b6e177c7e285f97873ffc8804a0724))

## [9.11.1](https://github.com/opengovsg/formsg/compare/v9.11.0...v9.11.1) (2026-08-19)


### Bug Fixes

* **aws-s3:** floor presigned URL expiry to whole seconds (#9861) ([#9861](https://github.com/opengovsg/formsg/commit/064422a4804a42e8d1ccabeb74b2d20cc916bd06))
* **snapshot-store:** finish aws-sdk v3 migration for the S5 snapshot store (#9868) ([#9868](https://github.com/opengovsg/formsg/commit/fd71a8e46440bffe27a2bccc9454d1c856b7d179))

## [9.11.0](https://github.com/opengovsg/formsg/compare/v9.10.1...v9.11.0) (2026-08-18)


### Features

* **i18n/EditFieldDrawer:** extract edit-fieldtype component text (#9832) ([#9832](https://github.com/opengovsg/formsg/commit/6683df9fe1f2bf77fbcbd729685aa44ab9662411))
* **save-draft:** enable save draft by default on forms created from scratch and remove flag requirements (#9833) ([#9833](https://github.com/opengovsg/formsg/commit/5e24250b3063aee06099062a6392380e517793bf))
* track time spent on form creation selection screen via DD RUM custom action (#9855) ([#9855](https://github.com/opengovsg/formsg/commit/8cf32410929928ef70293804c03c12acf162a58a))


### Chores

* **frontend:** log chunk preload failures to Datadog (#9847) ([#9847](https://github.com/opengovsg/formsg/commit/fb27fabc2bb1b1a41429b2f3201ab9b7b435f793))

## [9.10.1](https://github.com/opengovsg/formsg/compare/v9.10.0...v9.10.1) (2026-08-17)


### Bug Fixes

* **tests:** expect messageKey in MRF snapshot-write failure assertions (#9854) ([#9854](https://github.com/opengovsg/formsg/commit/99b07608366419a76efe557062f57a3b5be64929))


### Refactors

* **aws-sdk:** migrate to v3 (#9837) ([#9837](https://github.com/opengovsg/formsg/commit/58cd603b3dee781ca6d103ac41e18dd862d70dbb))
* **backend:** move messages to i18n keys (#9664) ([#9664](https://github.com/opengovsg/formsg/commit/c5511bcda5f266cda8555570bb3b4bd47944d866))

## [9.10.0](https://github.com/opengovsg/formsg/compare/v9.9.0...v9.10.0) (2026-08-14)


### Features

* **growthbook:** add adminEmail attribute for formid-json targeting (#9851) ([#9851](https://github.com/opengovsg/formsg/commit/51e670f2bf8ac4ce642978e0433cc132e9fa9094))


### Bug Fixes

* **workflow,logic:** auto-save on card switch discards edits (#9849) ([#9849](https://github.com/opengovsg/formsg/commit/dea502f7b1d04a2ec3758650cf71df166c5fe893))

## [9.9.0](https://github.com/opengovsg/formsg/compare/v9.8.0...v9.9.0) (2026-08-13)


### Features

* **mrf:** derive the wire webhook version from the content format (#9820) ([#9820](https://github.com/opengovsg/formsg/commit/5f95cfa180e373bc4a7b12c3318c074650177fb9))
* **mrf:** freeze a v4 snapshot before commit and send the reconstructed payload (S4) (#9822) ([#9822](https://github.com/opengovsg/formsg/commit/de84e33edd15645b3bd31ace101e901ca5bed626))
* **mrf:** widen the row content-version gate by consumer class (#9821) ([#9821](https://github.com/opengovsg/formsg/commit/8dc1f680ee53fa4715b6b8e6d9e939a06a50b87f))

## [9.8.0](https://github.com/opengovsg/formsg/compare/v9.7.2...v9.8.0) (2026-08-13)


### Features

* **logic:** click-to-edit logic cards (2/2) (#9786) ([#9786](https://github.com/opengovsg/formsg/commit/ea7559c23eb0f666e44e757eb21072cb117f2616))
* **workflow:** click-to-edit step cards (1/2) (#9781) ([#9781](https://github.com/opengovsg/formsg/commit/2c925823f43186b20e60b87a8e67a5c69f68589c))


### Bug Fixes

* **workflow,logic:** guard auto-save effect against double submit (#9838) ([#9838](https://github.com/opengovsg/formsg/commit/140d5e1acf44b10b423e803e9383787d59831283))

## [9.7.2](https://github.com/opengovsg/formsg/compare/v9.7.1...v9.7.2) (2026-08-13)


### Bug Fixes

* gate Form ID in admin notification JSON under formid-json feature flag (#9845) ([#9845](https://github.com/opengovsg/formsg/commit/eebbe00e5ce1998cd835d16fa7943010e55c5c62))

## [9.7.1](https://github.com/opengovsg/formsg/compare/v9.7.0...v9.7.1) (2026-08-12)


### Refactors

* make 8-char alphanumeric OTP permanent, remove otp-entropy-expanded flag (#9841) ([#9841](https://github.com/opengovsg/formsg/commit/a25335782ce49447cdf4182b6a3fb711d1dfe4c5))

## [9.7.0](https://github.com/opengovsg/formsg/compare/v9.6.1...v9.7.0) (2026-08-12)


### Features

* include Form ID as first entry of admin notification JSON (#9732) ([#9732](https://github.com/opengovsg/formsg/commit/da03ccbc6dcbe2e7464cfd0214b90d1b70ac1a3b))

## [9.6.1](https://github.com/opengovsg/formsg/compare/v9.6.0...v9.6.1) (2026-08-06)


### Refactors

* **mrf:** remove dead V3 field validators and response builders (#9825) ([#9825](https://github.com/opengovsg/formsg/commit/dc6d49b0250e80934e1293085e3a1afb833d1771))

## [9.6.0](https://github.com/opengovsg/formsg/compare/v9.5.0...v9.6.0) (2026-08-06)


### Features

* **mrf:** classify submittedSteps sub-fields per egress boundary (#9817) ([#9817](https://github.com/opengovsg/formsg/commit/5ad22167012d195a7b6e45660e539883a815b55b))
* **mrf:** send-time payload policy, reconstruction, and gates (M4 + M3) (#9819) ([#9819](https://github.com/opengovsg/formsg/commit/46c0c17522e61bcea9e4781926dfd6ebfc61594d))
* **mrf:** v4 submission-snapshot storage layer (M6 + M7) (#9818) ([#9818](https://github.com/opengovsg/formsg/commit/7c25fba4ac7ed87c8f4112af1f73f96289f2931d))

## [9.5.0](https://github.com/opengovsg/formsg/compare/v9.4.0...v9.5.0) (2026-08-06)


### Features

* alphanumeric OTPs behind otp-entropy-expanded feature flag (#9831) ([#9831](https://github.com/opengovsg/formsg/commit/ccfbaeec4942e1cc7d48fbd8d43900067058e5d7))

## [9.4.0](https://github.com/opengovsg/formsg/compare/v9.3.0...v9.4.0) (2026-08-06)


### Features

* **security:** pnpm defaults to harden against supply chain attacks (#9826) ([#9826](https://github.com/opengovsg/formsg/commit/c1b854db5882586ad769e34554d77398a4901307))


### Bug Fixes

* prevent MRF checkbox answers without a value from crashing the app (#9830) ([#9830](https://github.com/opengovsg/formsg/commit/9a46176bd764b669f0d41e3cc6faf1a24f468f2c))

## [9.3.0](https://github.com/opengovsg/formsg/compare/v9.2.0...v9.3.0) (2026-08-04)


### Features

* add publish and workflow feedback triggers (#9689) ([#9689](https://github.com/opengovsg/formsg/commit/0842828703d942ac980e059081c3b02eae773d74))
* replace thumbs up/down with 5-star rating UI (#9692) ([#9692](https://github.com/opengovsg/formsg/commit/0b0b4dc105dfcf08db1e4994dddbb0c2fabcd950))


### Dependencies

* **deps:** bump ip-address from 10.2.0 to 10.3.1 (#9824) ([#9824](https://github.com/opengovsg/formsg/commit/4c6a7863d2a147b764691a6ed33ec171ee701928))

## [9.2.0](https://github.com/opengovsg/formsg/compare/v9.1.0...v9.2.0) (2026-08-03)


### Features

* **i18n:** extract text from MultiLanguageSection components (#9647) ([#9647](https://github.com/opengovsg/formsg/commit/ad08ccc33a75afff093dc637678732602f79aa80))


### Bug Fixes

* **admin-form:** show error state when webhook settings fetch fails (#9524) ([#9524](https://github.com/opengovsg/formsg/commit/94977db80f6de483df5892e938ba209cb44d93e6))
* **login:** show toast for non-401 errors on sgID profile (#9768) ([#9768](https://github.com/opengovsg/formsg/commit/38ee7c439d917afc0aa319eeb247749df06183ff))
* add title to disabled table text cells  (#9582) ([#9582](https://github.com/opengovsg/formsg/commit/b35824b08af96c781c4570fdde2011576d6cc3d9))


### Chores

* **ci:** shard backend tests across 3 runners (#9796) ([#9796](https://github.com/opengovsg/formsg/commit/ea8ff4f89a10f083ec5892cc32dde93150479f46))

## [9.1.0](https://github.com/opengovsg/formsg/compare/v9.0.1...v9.1.0) (2026-08-03)


### Features

* **workflow-builder-redesign:** copy changes across workflow builder (#9733) ([#9733](https://github.com/opengovsg/formsg/commit/912d8682d03614aa3d5d1a24de96e61449a71f1f))


### Refactors

* **paper-forms:** reuse ProgressIndicator for set-up progress (#9793) ([#9793](https://github.com/opengovsg/formsg/commit/94fe9ae5127b55e0572810b29e1ee0e5c047f698))

## [9.0.1](https://github.com/opengovsg/formsg/compare/v9.0.0...v9.0.1) (2026-07-31)


### Bug Fixes

* **sdk:** improve large attachment decryption and handling (#9802) ([#9802](https://github.com/opengovsg/formsg/commit/a44f1e9cd351d951de61d888d76616b073e40b35))

## [9.0.0](https://github.com/opengovsg/formsg/compare/v8.9.0...v9.0.0) (2026-07-30)


### ⚠ BREAKING CHANGE

* **mrf:** MRF submissions are sent with version: 4 and
V4-shaped responses on the wire.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>

* feat(frontend): make V4 the FE working format for previous MRF responses

decryptSubmission now serves previous-step responses as V4: V4 blobs
(mrfVersion 2) pass through untouched and V3 blobs (mrfVersion 1 /
legacy) are adapted up via the SDK's adaptV3ToV4 — the inverse of the
old behavior, which downgraded V4 to V3 as the working format.

extractMrfPreviousStepResponseValue is rewritten as the inverse of
createResponsesV4 (V4 answer shapes → form input values); the old
version relied on V3 shapes coinciding with input values, which does
not hold for V4. A round-trip test pins inputs → createResponsesV4 →
extract as the identity for every prefillable field type, since step
N+1 re-submits non-editable values through this exact loop.

Legacy pre-mrfVersion submissions embed attachment content inside the
encrypted blob; adaptV3ToV4 drops that key, so decryptSubmission now
harvests it pre-adaptation (legacyAttachmentContents) for the
provider's backward-compat path.

Also drops the previousResponses prop on FormFields, which was unused.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>

* chore: clean up comments

* feat: make joi validation for provenance default to {}

* feat: Update apps/frontend/src/features/public-form/utils/decryptSubmission.ts

Co-authored-by: Eliot Lim <eliotlim@users.noreply.github.com>

### Features

* **mrf:** V4 response migration — PR 3/5 FE sends and works in V4 (#9782) ([#9782](https://github.com/opengovsg/formsg/commit/8929c1dce7379d2ab0e847719bb383ec13c41f32))

## [8.9.0](https://github.com/opengovsg/formsg/compare/v8.8.0...v8.9.0) (2026-07-30)


### Features

* zustand store + move feedback modal to builder page (#9688) ([#9688](https://github.com/opengovsg/formsg/commit/16cbfbc0c3a1c4c7e64b5ffab3b53f7959e7bd12))

## [8.8.0](https://github.com/opengovsg/formsg/compare/v8.7.0...v8.8.0) (2026-07-29)


### Features

* give admin CSAT its own db key + metric (#9787) ([#9787](https://github.com/opengovsg/formsg/commit/0affd4703008e5421ee635dd5a5ec72ec27a1a26))

## [8.7.0](https://github.com/opengovsg/formsg/compare/v8.6.2...v8.7.0) (2026-07-29)


### Features

* **mrf:** step-token write-guard for MRF next-step submissions (S3) (#9758) ([#9758](https://github.com/opengovsg/formsg/commit/9b124b4018b7eac81de53448d327c185b3839702))

## [8.6.2](https://github.com/opengovsg/formsg/compare/v8.6.1...v8.6.2) (2026-07-23)


### Bug Fixes

* **spcp:** accept iss param on OIDC login callback (inc-1274) (#9789) ([#9789](https://github.com/opengovsg/formsg/commit/84785ec79af798861b1740200b2ed4132c67c39b))

## [8.6.1](https://github.com/opengovsg/formsg/compare/v8.6.0...v8.6.1) (2026-07-23)


### Bug Fixes

* return 4xx instead of 5xx for MRF V4 field validation errors (#9788) ([#9788](https://github.com/opengovsg/formsg/commit/8c010739445f4598f9dd38e602d24df504a09d6a))

## [8.6.0](https://github.com/opengovsg/formsg/compare/v8.5.0...v8.6.0) (2026-07-23)


### Features

* reland v4 BE handling (reverts #9775) (#9785) ([#9775](https://github.com/opengovsg/formsg/commit/ed6bbd3fa548ce2d3d2d877bc04b398e9a3765ea))

## [8.5.0](https://github.com/opengovsg/formsg/compare/v8.4.0...v8.5.0) (2026-07-23)


### Features

* extract text from Logic Components (#9737) ([#9737](https://github.com/opengovsg/formsg/commit/a8b128f1c831864524c85628ca842439f1e005ad))


### Bug Fixes

* disable Others input when it isn't the selected option (#9784) ([#9784](https://github.com/opengovsg/formsg/commit/40e2db3929c7250b5afdc33963395d8521e33cae))
* reject OTP generation when form is not public (#9783) ([#9783](https://github.com/opengovsg/formsg/commit/a3df6f3fbbd70bd301d0884c83d8916acc7907f6))
* replace string placeholder in form feedback dialog (#9703) ([#9703](https://github.com/opengovsg/formsg/commit/7a0e594665655504a62ef3ce298504926a3281f1))

## [8.4.0](https://github.com/opengovsg/formsg/compare/v8.3.3...v8.4.0) (2026-07-22)


### Features

* v4 be cherry pick commits (#9776) ([#9776](https://github.com/opengovsg/formsg/commit/fa29b661a6735ec36335b8873bba3865e549f320))

## [8.3.3](https://github.com/opengovsg/formsg/compare/v8.3.2...v8.3.3) (2026-07-22)


### Dependencies

* **deps:** clear Dependabot alerts + fix ip SSRF bypass (2026-07) (#9774) ([#9774](https://github.com/opengovsg/formsg/commit/b61988ca37faf7b99147232aafae72c53a1b6df1))


### Chores

* revert v4 be (#9775) ([#9775](https://github.com/opengovsg/formsg/commit/cdc25de38ec1ac6ed708ecbe612aff30cf5c28ba))

## [8.3.2](https://github.com/opengovsg/formsg/compare/v8.3.1...v8.3.2) (2026-07-20)


### Bug Fixes

* **validation:** apply wildcard email domain matching to V4 validator (#9770) ([#9770](https://github.com/opengovsg/formsg/commit/dc000000c5c5b0471d34c3aac788332aff9b48f0))

## [8.3.1](https://github.com/opengovsg/formsg/compare/v8.3.0...v8.3.1) (2026-07-20)


### Bug Fixes

* **mrf:** re-validate only changed fields on MRF submissions (#9769) ([#9769](https://github.com/opengovsg/formsg/commit/f90658c263c43dd04bbffb466cb3930213088824))

## [8.3.0](https://github.com/opengovsg/formsg/compare/v8.2.0...v8.3.0) (2026-07-20)


### Features

* **mrf:** V4 response migration — PR 2/5 BE V4-native + V3 wire shim (#9637) ([#9637](https://github.com/opengovsg/formsg/commit/2a47c47e707d5c429257092c9b9ce78f3ff8e118))

## [8.2.0](https://github.com/opengovsg/formsg/compare/v8.1.0...v8.2.0) (2026-07-16)


### Features

* **mrf:** V4 response migration — PR 1/5 foundation (types, utils, validators) (#9633) ([#9633](https://github.com/opengovsg/formsg/commit/7a4a4d42271c4ea1c0b29f981c3883935772b32a))


### Bug Fixes

* prevent pollution of v1 and v2 metrics due to different scales (#9763) ([#9763](https://github.com/opengovsg/formsg/commit/23cf1b3b58e5adddd6c33ad865b4e346a46e4836))


### Dependencies

* **deps:** resolve critical/high Dependabot alerts (#9764) ([#9764](https://github.com/opengovsg/formsg/commit/7bf093da4ce719f7310b9c1c143d78bacf4d4a90))

## [8.1.0](https://github.com/opengovsg/formsg/compare/v8.0.3...v8.1.0) (2026-07-16)


### Features

* **workflow-builder-redesign:** add workflow-builder-redesign feature flag foundation (#9730) ([#9730](https://github.com/opengovsg/formsg/commit/82f5faf35730e6db58554a026b180e7442346d38))
* extend admin feedback schema for 1-5 rating + triggers (#9684) ([#9684](https://github.com/opengovsg/formsg/commit/7ac910e958921c29dd7735ebbffc4176591136c7))


### Chores

* speed up jest runs by removing default local code coverage collection (#9757) ([#9757](https://github.com/opengovsg/formsg/commit/ab6c7015033aa970d633e642d6343c296ec375b2))

## [8.0.3](https://github.com/opengovsg/formsg/compare/v8.0.2...v8.0.3) (2026-07-14)


### Chores

* removing unusued & stale gb flags (#9738) ([#9738](https://github.com/opengovsg/formsg/commit/fc4d6aa1cf0a968522f856690e35f4f833ca36f9))

## [8.0.2](https://github.com/opengovsg/formsg/compare/v8.0.1...v8.0.2) (2026-07-14)


### Chores

* remove deprecated auth types from form settings UI (#9604) ([#9604](https://github.com/opengovsg/formsg/commit/bf8e9d57dd9ee7458b05d093adc18c0e5c85c7b8))

## [8.0.1](https://github.com/opengovsg/formsg/compare/v8.0.0...v8.0.1) (2026-07-08)


### Bug Fixes

* **paper forms tracking:** reword origin question and new-process option (#9707) ([#9707](https://github.com/opengovsg/formsg/commit/6362d3b11f6b9c53e675af6eabafefeb824c02d9))
* **rum-privacy:** mask secret key and decrypted responses in session replays (#9708) ([#9708](https://github.com/opengovsg/formsg/commit/7a2030627e046cba57aea1a863d24bc1d10e6d3e))

## [8.0.0](https://github.com/opengovsg/formsg/compare/v7.38.0...v8.0.0) (2026-07-06)


### ⚠ BREAKING CHANGE

* remove unused charts specific submission retrieval endpoint (#9395)

### Features

* remove unused charts specific submission retrieval endpoint (#9395) ([#9395](https://github.com/opengovsg/formsg/commit/1793abd28489134e38f2588fdb051a975d98db35))


### Chores

* fix lint issue in AdminSubmissionsService.ts (#9706) ([#9706](https://github.com/opengovsg/formsg/commit/ac34d660bea5e8ccafcf9a4c701cb54356cf9b10))

## [7.38.0](https://github.com/opengovsg/formsg/compare/v7.37.1...v7.38.0) (2026-07-06)


### Features

* **landing:** redesign landing page for gov evaluators (#9697) ([#9697](https://github.com/opengovsg/formsg/commit/062e62247d4163ee66b22f35f190019462c61bae))

## [7.37.1](https://github.com/opengovsg/formsg/compare/v7.37.0...v7.37.1) (2026-07-06)


### Bug Fixes

* save prefilled values in draft (#9696) ([#9696](https://github.com/opengovsg/formsg/commit/db35bd534b7ead0e6c258af01e602c4bf1d9a444))

## [7.37.0](https://github.com/opengovsg/formsg/compare/v7.36.1...v7.37.0) (2026-07-06)


### Features

* add changelog and pre-release checklist to step summary (#9699) ([#9699](https://github.com/opengovsg/formsg/commit/4a3536de0c1d72e5dd39300c2303fb1e8b2c31dd))
* instrument virus scanner logs with formid (#9704) ([#9704](https://github.com/opengovsg/formsg/commit/de59a7aa60d33b1cc1036e6557f4f6f128645742))

## [7.36.1](https://github.com/opengovsg/formsg/compare/v7.36.0...v7.36.1) (2026-07-03)

## [7.36.0](https://github.com/opengovsg/formsg/compare/v7.35.2...v7.36.0) (2026-07-03)


### Features

* edit release notes on recut (#9698) ([#9698](https://github.com/opengovsg/formsg/commit/d92a73d613d017bdb9acc091de0d2e9990e6ef05))

## [7.35.2](https://github.com/opengovsg/formsg/compare/v7.35.1...v7.35.2) (2026-07-03)


### Bug Fixes

* **builder:** allow text input spaces in builder page fields (#9552) (#9553) ([#9552](https://github.com/opengovsg/formsg/commit/20bb8f1a07bcff8a5a4c76e31b08d9093f40c2fe))

## [7.35.1](https://github.com/opengovsg/formsg/compare/v7.35.0...v7.35.1) (2026-07-02)


### Bug Fixes

* localise attachment decryption toast (#9695) ([#9695](https://github.com/opengovsg/formsg/commit/5e0f2f0c52ad7c010e94a35ff6a4564e80db7a6c))
* support better formatting in desc, messages (#9508) ([#9508](https://github.com/opengovsg/formsg/commit/d2f264dcfe21d814bbcf704ebf35cb993b0c1038))

## [7.35.0](https://github.com/opengovsg/formsg/compare/v7.34.4...v7.35.0) (2026-07-01)


### Features

* gate admin feedback behind feature flag (#9683) ([#9683](https://github.com/opengovsg/formsg/commit/ab5541ca38797b8e7db8d4819b982fdd9b1e2994))

## [7.34.4](https://github.com/opengovsg/formsg/compare/v7.34.3...v7.34.4) (2026-07-01)


### Bug Fixes

* **ci:** don't cancel in-flight deploys + speed up release build/deploy (#9690) ([#9690](https://github.com/opengovsg/formsg/commit/33a449d8735d58a99011ab5be1722a0521e592bb))


### Dependencies

* **deps:** bump express-request-id and @types/express-request-id (#9417) ([#9417](https://github.com/opengovsg/formsg/commit/2efc878e4fc39542be2a4bf79d79f8062b6d3a77))

## [7.34.3](https://github.com/opengovsg/formsg/compare/v7.34.2...v7.34.3) (2026-06-30)


### Dependencies

* **deps:** bump multer from 2.1.1 to 2.2.0 (#9638) ([#9638](https://github.com/opengovsg/formsg/commit/f2792b9cb53981c73c7d5d6b86c78e94de159fe3))
* **deps:** bump nodemailer from 8.0.7 to 9.0.1 (#9645) ([#9645](https://github.com/opengovsg/formsg/commit/a26524ed6e34106e6489298fb88769923bc3f792))


### Dev-Dependencies

* **deps-dev:** bump esbuild from 0.25.9 to 0.28.1 (#9607) ([#9607](https://github.com/opengovsg/formsg/commit/5b49e3ae32d355a92c24ac788c9efc85de779433))
* **deps-dev:** bump form-data from 4.0.5 to 4.0.6 (#9640) ([#9640](https://github.com/opengovsg/formsg/commit/ba4790e216464b2458a8d34cef6f81ffdfe21b96))

## [7.34.2](https://github.com/opengovsg/formsg/compare/v7.34.1...v7.34.2) (2026-06-30)


### Dependencies

* **deps:** bump multiparty from 4.2.3 to 4.3.0 (#9443) ([#9443](https://github.com/opengovsg/formsg/commit/d84b6f546eeca26b9ba5d9d863f62c0ad27a3418))
* **deps:** bump react-router from 6.30.3 to 6.30.4 (#9548) ([#9548](https://github.com/opengovsg/formsg/commit/a2e0e3b7defae65e380277510b0a4782aff9ad90))
* **deps:** bump uuid from 9.0.1 to 14.0.0 (#9478) ([#9478](https://github.com/opengovsg/formsg/commit/e6944580928a24be52b16baacfd31c9fc0bc3c9d))


### Dev-Dependencies

* **deps-dev:** bump vitest from 3.2.4 to 3.2.6 (#9567) ([#9567](https://github.com/opengovsg/formsg/commit/c80440a87415ba8a4cf4659d67be21bfa94ad36a))

## [7.34.1](https://github.com/opengovsg/formsg/compare/v7.34.0...v7.34.1) (2026-06-25)


### Bug Fixes

* **frontend:** prevent Instructions tab crash (React error #31) (#9667) ([#31](https://github.com/opengovsg/formsg/commit/680cb4fe69b39139f8e695ac59b93680e0a65c4f))

## [7.34.0](https://github.com/opengovsg/formsg/compare/v7.33.0...v7.34.0) (2026-06-25)


### Features

* **mrf-cutover:** polish cutover copy, badges, and migration UX (#9621) ([#9621](https://github.com/opengovsg/formsg/commit/b759d75d9c8f4fc45b421dee6e2a4f51650c3b11))
* progressive disclosure + plain-language copy for email notifications page (#9657) ([#9657](https://github.com/opengovsg/formsg/commit/9904b56e4a8119fa41ad442b4789b7eb4ebde0d4))


### Bug Fixes

* replace unused malicious file error with guardduty error (#9663) ([#9663](https://github.com/opengovsg/formsg/commit/8c70cfd1eb42c86a87eb57a5b09429ec7a1c5f89))

## [7.33.0](https://github.com/opengovsg/formsg/compare/v7.32.0...v7.33.0) (2026-06-23)


### Features

* **ci:** improve release process (#9518) ([#9518](https://github.com/opengovsg/formsg/commit/e709a5bdb3b54843c3e5a59544ba12825381fbe2))


### Bug Fixes

* **ci:** add deploy key and fix dependencies (#9661) ([#9661](https://github.com/opengovsg/formsg/commit/37c6633a2307ea97b0e68088c1e15f3b297e3940))
* **ci:** persist deploy key for tagging and version bump commits (#9662) ([#9662](https://github.com/opengovsg/formsg/commit/7d54dae81fc7441f703cf2c4276847b22f555613))


### Builds

* merge release v7.32.0 back to develop (#9660) ([#9660](https://github.com/opengovsg/formsg/commit/ede60f44342cc684b2abe91bbae9660192bbb264))

## [7.32.0](https://github.com/opengovsg/formsg/compare/v7.31.0...v7.32.0) (2026-06-23)


### Features

* **frontend:** update restrict email domains placeholder (#9654) ([#9654](https://github.com/opengovsg/formsg/commit/dbb9ef61574b80b06687c753778d9e8e18228282))


### Miscellaneous

* Merge pull request #9656 from opengovsg/copy-change-drag-field-from-left ([#9656](https://github.com/opengovsg/formsg/commit/94011507d0c34e2997bd2a1b39e831986acdcc82))

## [7.31.0](https://github.com/opengovsg/formsg/compare/v7.29.0...v7.31.0) (2026-06-22)


### Features

* **backend:** wildcard email domains (#9606) ([#9606](https://github.com/opengovsg/formsg/commit/209c0a59b11416ce834353757278fc6911639ef2))
* **frontend:** add sidebar navigation labels feature flagged (#9591) ([#9591](https://github.com/opengovsg/formsg/commit/172775ba08491abf24ec560c65537f2be5fcb29b))
* **paper forms tracking:** form-origin frontend selection (part 2) (#9579) ([#9579](https://github.com/opengovsg/formsg/commit/2161cc1c320f8f31e4df61f9202787d5818368f0))


### Bug Fixes

* **frontend:** gate useUser on isAuthenticated to prevent 401 spike (#9650) ([#9650](https://github.com/opengovsg/formsg/commit/ffa56e6c453ee0d6935bf76dd2d73a0aa50b08f0))


### Miscellaneous

* Merge pull request #9648 from opengovsg/release_v7.30.0 ([#9648](https://github.com/opengovsg/formsg/commit/64d986b0497a30924e9acadcaca59c717724c78f))
* Merge remote-tracking branch 'origin/develop' into release-al2 ([893e429](https://github.com/opengovsg/formsg/commit/893e4299423bc06253e1feccc30f8bb397e1a318))

## [7.30.0](https://github.com/opengovsg/formsg/compare/v7.29.0...v7.30.0) (2026-06-22)


### Features

* **backend:** wildcard email domains (#9606) ([#9606](https://github.com/opengovsg/formsg/commit/209c0a59b11416ce834353757278fc6911639ef2))
* **frontend:** add sidebar navigation labels feature flagged (#9591) ([#9591](https://github.com/opengovsg/formsg/commit/172775ba08491abf24ec560c65537f2be5fcb29b))
* **paper forms tracking:** form-origin frontend selection (part 2) (#9579) ([#9579](https://github.com/opengovsg/formsg/commit/2161cc1c320f8f31e4df61f9202787d5818368f0))

## [7.29.0](https://github.com/opengovsg/formsg/compare/v7.28.1...v7.29.0) (2026-06-15)


### Features

* **paper forms tracking:** form-origin model + backend persistence (part 1) (#9576) ([#9576](https://github.com/opengovsg/formsg/commit/0ae1a540624208dc86c77378b3b064dddddeacfe))


### Bug Fixes

* **copy:** align dashboard dropdown menu's copy with rest of platform (#9608) ([#9608](https://github.com/opengovsg/formsg/commit/5fe504743b8051d5e0b581363bfc765f3f8037b1))
* add require for form (#9610) ([#9610](https://github.com/opengovsg/formsg/commit/3d51cebf9d74f38d839fa9b7bad3c9be5d6f380d))

## [7.28.1](https://github.com/opengovsg/formsg/compare/v7.28.0...v7.28.1) (2026-06-12)


### Bug Fixes

* **backend:** improve metadata logging selectivity ([51abcdf](https://github.com/opengovsg/formsg/commit/51abcdfc98e044d12ff73d79b38696b6b89c76df))

## [7.28.0](https://github.com/opengovsg/formsg/compare/v7.27.0...v7.28.0) (2026-06-11)


### Features

* add headers to questionAnswerPairs; affecting mrf nextstep, workflow completion, respondent copy emails ([08b9e25](https://github.com/opengovsg/formsg/commit/08b9e252cfae5d3fcce02a4c91c0ff64d7b87e29))
* add JSON to MRF emails ([18c613a](https://github.com/opengovsg/formsg/commit/18c613a4ddb097b5bcca1b77551fb0d233d0bc93))
* add verified prefix to questionAnswer ([6c89002](https://github.com/opengovsg/formsg/commit/6c890028d3cac88137c89031fae16538f7c00f26))
* implement standardised email template for payment form, feature-flagged ([1a0ddf6](https://github.com/opengovsg/formsg/commit/1a0ddf66265ef314d28e4d2343bf18ee62fb793f))
* include 'Others :' in checkbox & radio others field ([4f23b42](https://github.com/opengovsg/formsg/commit/4f23b42510e40f4cf09416ba42db4f1cd0b4e994))
* make MRF JSON table delimiters ;, implement foothole to use formSetting to determine delimiter used for the future ([59c474b](https://github.com/opengovsg/formsg/commit/59c474b796c20727c459daf9e43345a348653561))
* show headers with different styles in email template ([d0c4075](https://github.com/opengovsg/formsg/commit/d0c40758baf1a7f768a718774a7278dfb402ec1a))


### Bug Fixes

* add fieldType to storage mode respondent copy so headers take header css property in email template ([7eebf73](https://github.com/opengovsg/formsg/commit/7eebf734f723c2e5f09537b8157c1dbb4c912457))
* preserve line breaks in standardised email template responses (#9592) ([#9592](https://github.com/opengovsg/formsg/commit/1c1bb6c1ab215eb161eb59bce1c7a3a7b8aed4a5))
* rename [MyInfo] with [Myinfo] ([c29de94](https://github.com/opengovsg/formsg/commit/c29de94b08ca83d82603fe49b4273126b177294c))
* tests & linting ([0c5a4f6](https://github.com/opengovsg/formsg/commit/0c5a4f6c4cca0fcf1e80a038d113cae25f72e017))


### Chores

* move non_response_field_set to shared file to be used by FE and BE ([cecbef1](https://github.com/opengovsg/formsg/commit/cecbef130cbe625e215d8b69c515aa4c24502a42))


### Miscellaneous

* Merge pull request #9505 from opengovsg/feat/email-standardisation-phase-3 ([#9505](https://github.com/opengovsg/formsg/commit/ced5773d208035d2ea58c862d06898093a3fc194))
* resolve JSON DOM tree status in email template ([6621269](https://github.com/opengovsg/formsg/commit/6621269b2e5d62325c11139bbe794d1edcd5e576))

## [7.27.0](https://github.com/opengovsg/formsg/compare/v7.26.1...v7.27.0) (2026-06-10)


### Features

* short answer prefill progressive disclosure (#9565) ([#9565](https://github.com/opengovsg/formsg/commit/4623122db933dfdf0fc007d43f99e9a4e9c5fd5a))


### Miscellaneous

* Merge pull request #9577 from opengovsg/feat/v4-encryption-improvements ([#9577](https://github.com/opengovsg/formsg/commit/f79c81e413546eb0408aa4eda2b479bb2904c5d9))

## [7.26.1](https://github.com/opengovsg/formsg/compare/v7.26.0...v7.26.1) (2026-06-09)


### Bug Fixes

* add replyTo and X-Formsg-Submission-ID headers to MRF outcome emails (#9570) ([#9570](https://github.com/opengovsg/formsg/commit/b7e9c320686c326dc9c6518da4b3a97875cdc980))


### Miscellaneous

* Merge pull request #9568 from opengovsg/chore/revert-number-field-buttons-removal ([#9568](https://github.com/opengovsg/formsg/commit/d1698445285a9b0be20d5ecf02d955cbb2500081))

## [7.26.0](https://github.com/opengovsg/formsg/compare/v7.25.0...v7.26.0) (2026-06-08)


### Features

* **frontend:** link "What's new" to Gitbook guide (#9557) ([#9557](https://github.com/opengovsg/formsg/commit/319707fcc7c56e179a02dd2238edc0eaae98328f))


### Bug Fixes

* **frontend:** show "(optional)" beside Description for input fields (#9562) ([#9562](https://github.com/opengovsg/formsg/commit/972d81cd0c8d9402bedf93afb48976fe3011e0fb))

## [7.25.0](https://github.com/opengovsg/formsg/compare/v7.24.0...v7.25.0) (2026-06-08)


### Features

* **frontend:** remove beta badge from save draft toggle (#9556) ([#9556](https://github.com/opengovsg/formsg/commit/d616a9b816ac3bfcdb44744c0cd906a60984c60b))
* **mrf-cutover:** default DuplicateFormModal to MRF with storage-mode escape hatch (5/6) (#9466) ([#9466](https://github.com/opengovsg/formsg/commit/0be568327e716eca49248afc43655f9ba845cdaa))


### Chores

* add observability for v4 encryption failures (#9559) ([#9559](https://github.com/opengovsg/formsg/commit/34b23d9c4e722adf40c7875042dba5a710362ebe))

## [7.24.0](https://github.com/opengovsg/formsg/compare/v7.23.0...v7.24.0) (2026-06-04)


### Features

* answer object encryption (#9502) ([#9502](https://github.com/opengovsg/formsg/commit/ebe965c733d8f73114b2f0ea2fdcfeb6c0ba3f1b))

## [7.23.0](https://github.com/opengovsg/formsg/compare/v7.22.1...v7.23.0) (2026-06-04)


### Features

* **i18n:** add landing payments and not found error pages (#9522) ([#9522](https://github.com/opengovsg/formsg/commit/17d59ca99bd96c77d045219842a92416e61b5640))


### Bug Fixes

* **NumberField:** remove +/- stepper buttons (#9444) (#9448) ([#9444](https://github.com/opengovsg/formsg/commit/0c4c1ff66b3c39f8b532559bc1ba1c3bc884e30d))
* **table:** add default for dropdown columns (#9526) ([#9526](https://github.com/opengovsg/formsg/commit/ca979eb7d3bc6fbbef6aa75de8aa2a846e6f52af))
* enable line breaks in thank you page message (#9507) ([#9507](https://github.com/opengovsg/formsg/commit/ffccdd52202fa511ad05e27f08fbb496db0b19af))


### Chores

* add agent context and scratch to gitignore (#9544) ([#9544](https://github.com/opengovsg/formsg/commit/e386cd06986d89dbf0a7e454f2dcfe5786244c7c))


### Miscellaneous

* Merge pull request #9465 from opengovsg/feat/create-form-modal-cutover ([#9465](https://github.com/opengovsg/formsg/commit/46add49ed851cf3fcaaed323b5ad4a031f57d2c2))
* Merge pull request #9527 from opengovsg/fix/signature-hover-theme-color ([#9527](https://github.com/opengovsg/formsg/commit/0b64e549b7064e6b318b7b85f9c89aba703a97f6))
* Merge pull request #9545 from opengovsg/fix/optional-pdf-display ([#9545](https://github.com/opengovsg/formsg/commit/7fedc79f69e3aaf92d4415c30b3a8f18e1f67fc0))

## [7.22.1](https://github.com/opengovsg/formsg/compare/v7.22.0...v7.22.1) (2026-06-03)


### Bug Fixes

* **backend:** stripe event handling syntax error (#9536) ([#9536](https://github.com/opengovsg/formsg/commit/4446d74c1a7bfcda0b7655a17b65602db4d66148))


### Miscellaneous

* Merge pull request #9532 from opengovsg/fix/backend/handle-non-formsg-stripe-events ([#9532](https://github.com/opengovsg/formsg/commit/a399838ca32d7d227061f2fbf3eb9d92446b917c))

## [7.22.0](https://github.com/opengovsg/formsg/compare/v7.21.2...v7.22.0) (2026-06-03)


### Features

* **mrf-cutover:** foundation — beta flag, feature flag key, escape-hatch copy composer (1/6) (#9462) ([#9462](https://github.com/opengovsg/formsg/commit/7c498f72bcf9f23c5e1a0da4c4832cb31b87232d))
* **mrf-cutover:** webhook v1 schema infobox on storage-mode settings (3/6) (#9463) ([#9463](https://github.com/opengovsg/formsg/commit/e885b98a44c897071132b28e9f4fa3b7d08c8c63))


### Bug Fixes

* add mt to webhook section (#9530) ([#9530](https://github.com/opengovsg/formsg/commit/3b192a38fb3ba0d367fd3ae2c909a397ddcd8012))


### Miscellaneous

* Merge pull request #9468 from opengovsg/refactor/modal-cutover-prep ([#9468](https://github.com/opengovsg/formsg/commit/b4b89a78a081e5a7148c65bb1f123a0d4224ec86))


### Builds

* merge 7.21.2 back to develop (#9521) ([#9521](https://github.com/opengovsg/formsg/commit/2d7a69174f7efd125450e0e851bc2ecb96fe6482))

## [7.21.2](https://github.com/opengovsg/formsg/compare/v7.21.1...v7.21.2) (2026-06-02)


### Miscellaneous

* Merge pull request #9517 from opengovsg/stg-alt2 ([#9517](https://github.com/opengovsg/formsg/commit/72e6634b6a23bd600300fe1ef5c0c958bed1e43b))

## [7.21.1](https://github.com/opengovsg/formsg/compare/v7.21.0...v7.21.1) (2026-05-28)


### Bug Fixes

* **backend:** reject 0-byte uploads at presigned POST policy (#9483) ([#9483](https://github.com/opengovsg/formsg/commit/bc83515e5f79fb937e9300d8ffb91444991f4284))
* **backend:** update sso integration behavior (#9459) ([#9459](https://github.com/opengovsg/formsg/commit/b6434431efe9e2be0a4e2d395b308c5d37bd930d))
* **table:** show full dropdown label in disabled MRF cells (#9501) ([#9501](https://github.com/opengovsg/formsg/commit/d9bdd5b4d63816b028714752ec9b7727fc011295))

## [7.21.0](https://github.com/opengovsg/formsg/compare/v7.20.7...v7.21.0) (2026-05-26)


### Features

* **i18n:** extract text for admin form settings (#9422) ([#9422](https://github.com/opengovsg/formsg/commit/cd1fb38e0523cff31fb91bcd2182ac4bae278c0b))


### Refactors

* rename billing to singpass transactions (#9424) ([#9424](https://github.com/opengovsg/formsg/commit/a7f585ff468a8589ce0bdec74d2a98ecfaae1d66))

## [7.20.7](https://github.com/opengovsg/formsg/compare/v7.20.6...v7.20.7) (2026-05-26)


### Bug Fixes

* **frontend:** close 0-byte upload bypass paths in attachment field (#9482) ([#9482](https://github.com/opengovsg/formsg/commit/5a92062b753b95026bb0b99e2ab6eb8e9c38f469))
* signature canvas for v4 display (#9485) ([#9485](https://github.com/opengovsg/formsg/commit/f0e7c03cc1f93c91e97761c5a65f16a2e7c0d533))

## [7.20.6](https://github.com/opengovsg/formsg/compare/v7.20.5...v7.20.6) (2026-05-25)


### Bug Fixes

* mrf v3 webhook retries, payload inconsistencies and incorrect submittedSteps values (#9414) ([#9414](https://github.com/opengovsg/formsg/commit/953b2f3091d909d7fcfa22f606c50150a9bc5816))


### Documentation

* Add DPG badge to README (#9477) ([#9477](https://github.com/opengovsg/formsg/commit/f09922de5b78b31c1472b418558ae5ac5e28315e))


### Chores

* email subject title update (#9486) ([#9486](https://github.com/opengovsg/formsg/commit/7f14e809aae2a13b395079f25627d7c68e2b1b7f))

## [7.20.5](https://github.com/opengovsg/formsg/compare/v7.20.4...v7.20.5) (2026-05-21)


### Bug Fixes

* **backend:** otp prefix paste ([c53ab7e](https://github.com/opengovsg/formsg/commit/c53ab7e5551eb3a59a9c940ea48ffd2de76ebda7))
* **sms:** separate OTP prefix from digits in verification SMS ([3ea5762](https://github.com/opengovsg/formsg/commit/3ea5762f7a409fe7f2b8338c55aaf089e8c2df83))


### Miscellaneous

* Merge pull request #9469 from opengovsg/fix/frontend/react-translate-compatibility ([#9469](https://github.com/opengovsg/formsg/commit/56ca62beae22d3db7e5739bad2be3123d428f2ac))

## [7.20.4](https://github.com/opengovsg/formsg/compare/v7.20.3...v7.20.4) (2026-05-21)


### Miscellaneous

* Merge pull request #9458 from opengovsg/fix/v4-response-page-numbering1 ([#9458](https://github.com/opengovsg/formsg/commit/2659e9ccec10839061acf0bb1f82ea991ab84163))

## [7.20.3](https://github.com/opengovsg/formsg/compare/v7.20.2...v7.20.3) (2026-05-19)


### Bug Fixes

* increase myinfo circuit breaker timeout to 30000ms (#9445) ([#9445](https://github.com/opengovsg/formsg/commit/2ae61017a284307fadad4286b889597a205ca0f5))
* use POSIX compliant syntax in husky hook scripts for shell interoperability (#9432) ([#9432](https://github.com/opengovsg/formsg/commit/903e9811b235435d5dbd472b5249b6eaa5fedab3))


### Chores

* add v1 Claude Code agent skills configuration (#9436) ([#9436](https://github.com/opengovsg/formsg/commit/efdb82c7df76873e1ff51a310d8cd9f4b741fb4f))


### Miscellaneous

* Merge pull request #9435 from opengovsg/chore/add-formid-feature-flag ([#9435](https://github.com/opengovsg/formsg/commit/e3db44535728ab973182a3211b9efaa101081324))

## [7.20.2](https://github.com/opengovsg/formsg/compare/v7.20.1...v7.20.2) (2026-05-16)


### Bug Fixes

* add shouldWrapChildren to button component to fix translation engine issues (#9427) ([#9427](https://github.com/opengovsg/formsg/commit/fd3c6ab93cd894fdb3fbe10296e7ecee45eb1f67))


### Builds

* merge v7.20.1 back to develop (#9429) ([#9429](https://github.com/opengovsg/formsg/commit/8189ee1060da4cd75d364dfd51f6e4001f2338de))

## [7.20.1](https://github.com/opengovsg/formsg/compare/v7.20.0...v7.20.1) (2026-05-14)


### Bug Fixes

* **security:** 2026-05-07 bump dependencies (#9394) ([#9394](https://github.com/opengovsg/formsg/commit/f8b6edf7ec14ffe3f6bd9eb4231b7844ff4d403f))

## [7.20.0](https://github.com/opengovsg/formsg/compare/v7.19.0...v7.20.0) (2026-05-14)


### Features

* answer object decryption (#9371) ([#9371](https://github.com/opengovsg/formsg/commit/7f630e84c519c50e3a76372941d1f731295f3c28))


### Bug Fixes

* verified content in response page (#9420) ([#9420](https://github.com/opengovsg/formsg/commit/43d66015902da581a362aa4b835d43a6ca23840a))

## [7.19.0](https://github.com/opengovsg/formsg/compare/v7.18.2...v7.19.0) (2026-05-13)


### Features

* email standardisation phase 2 (#9390) ([#9390](https://github.com/opengovsg/formsg/commit/4f36cb5eb9fc0eda804c27ba116acd97a507ae2f))

## [7.18.2](https://github.com/opengovsg/formsg/compare/v7.18.1...v7.18.2) (2026-05-12)


### Bug Fixes

* **backend:** enable s3 virus scanner retry (#9370) ([#9370](https://github.com/opengovsg/formsg/commit/d933ee245a02ce924a9abb384df88dea11ea4eac))
* signature field draggability interaction (#9398) ([#9398](https://github.com/opengovsg/formsg/commit/9c9cb1017ad37c9dadab02d4b71c2491d08ba7ce))

## [7.18.1](https://github.com/opengovsg/formsg/compare/v7.18.0...v7.18.1) (2026-05-11)


### Chores

* pin pnpm@10.30.3 as packagemanager in package.json (#9399) ([#9399](https://github.com/opengovsg/formsg/commit/3153211505e0c53eb34892f935467f74163fc793))

## [7.18.0](https://github.com/opengovsg/formsg/compare/v7.17.1...v7.18.0) (2026-05-07)


### Features

* support charts for MRF (#9383) ([#9383](https://github.com/opengovsg/formsg/commit/9f42b104b2111cdcd52f18c190913ad757111085))

## [7.17.1](https://github.com/opengovsg/formsg/compare/v7.17.0...v7.17.1) (2026-05-07)


### Bug Fixes

* **duplications:** secret key file has old form name (#9391) ([#9391](https://github.com/opengovsg/formsg/commit/34bf85c878110f39b9b7d6bc7a91e505b96fc3a8))
* respondent copy custom body line breaks (#9384) ([#9384](https://github.com/opengovsg/formsg/commit/2b82052c337c91517ee05ac8eb7fee559c38a67d))

## [7.17.0](https://github.com/opengovsg/formsg/compare/v7.16.2...v7.17.0) (2026-05-05)


### Features

* **frontend:** enable admin rum (#9374) ([#9374](https://github.com/opengovsg/formsg/commit/6b01afe862fe9674322a45f0f66c6940d418184e))

## [7.16.2](https://github.com/opengovsg/formsg/compare/v7.16.1...v7.16.2) (2026-05-05)


### Miscellaneous

* Merge pull request #9385 from opengovsg/fix/issue-email-sending ([#9385](https://github.com/opengovsg/formsg/commit/3562285605f193f1102669786500c2e095d01f51))

## [7.16.1](https://github.com/opengovsg/formsg/compare/v7.16.0...v7.16.1) (2026-05-04)


### Miscellaneous

* Merge pull request #9368 from opengovsg/feat/nric-whitelist-mrf ([#9368](https://github.com/opengovsg/formsg/commit/9ac05e2c5a69c62e0eb7292b038ca27931bc40ea))

## [7.16.0](https://github.com/opengovsg/formsg/compare/v7.15.0...v7.16.0) (2026-05-04)


### Features

* extract tract for admin form settings (#9378) ([#9378](https://github.com/opengovsg/formsg/commit/73e11734f300b0cb8301423f780dd567f39c3601))


### Chores

* **auth:** remove unused auth functions (#9375) ([#9375](https://github.com/opengovsg/formsg/commit/113347faa900e6d0f3cb2f96e54337f56a32f95b))
* **vscode:** add copilot instructions, deepwiki mcp (#9366) ([#9366](https://github.com/opengovsg/formsg/commit/e6dc6eb2d4342b3dd33f7ddf3a3ae741246cbafd))

## [7.15.0](https://github.com/opengovsg/formsg/compare/v7.14.0...v7.15.0) (2026-04-30)


### Features

* **frontend:** use template nudges (#9335) ([#9335](https://github.com/opengovsg/formsg/commit/76f88df17e9b5fcbe7b7d4c8507922d4f0c3d239))

## [7.14.0](https://github.com/opengovsg/formsg/compare/v7.13.0...v7.14.0) (2026-04-30)


### Features

* **i18n:** extract builder and field row text in create flow (#9367) ([#9367](https://github.com/opengovsg/formsg/commit/ad300ba7ada9828f189120cc3ad63f78bd324318))
* **i18n:** extract text public form comps (#9261) ([#9261](https://github.com/opengovsg/formsg/commit/1a7f31cde3943305b3a81670e001aab37b7d22a9))
* draggable form field (#9357) ([#9357](https://github.com/opengovsg/formsg/commit/e32f816c606f1192eb442b89afd72ef98a12c87a))


### Documentation

* **readme:** correct deepwiki repo link casing (#9369) ([#9369](https://github.com/opengovsg/formsg/commit/332104003f8ff52998de5d2f8428425645bc1e2a))

## [7.13.0](https://github.com/opengovsg/formsg/compare/v7.12.3...v7.13.0) (2026-04-28)


### Features

* **i18n:** extract text from BuilderAndDesignDrawer, FieldListDrawer  (#9255) ([#9255](https://github.com/opengovsg/formsg/commit/4aa850cd40fdf67c2ef69a6a21c2c6235670d9e6))


### Miscellaneous

* Merge pull request #9361 from opengovsg/fix/ci/update-codeql-config-prod ([#9361](https://github.com/opengovsg/formsg/commit/fd618b53fbf4530e883bb61e1adf02271133e671))

## [7.12.3](https://github.com/opengovsg/formsg/compare/v7.12.2...v7.12.3) (2026-04-27)


### Bug Fixes

* **sdk:** bump axios 1.15.2 (#9358) ([#9358](https://github.com/opengovsg/formsg/commit/ed2ec2f54ec5d94948818eaaf060534c37af6fae))


### Chores

* update logform typing and bump winston (#9151) ([#9151](https://github.com/opengovsg/formsg/commit/c79d422b5f0a9a94b33a81d3f149069ac633739d))


### Miscellaneous

* Merge pull request #9152 from opengovsg/feat/bump-sqs-consumer-producer ([#9152](https://github.com/opengovsg/formsg/commit/a1ca41a90a08b24d781733282a06178cff045fec))

## [7.12.2](https://github.com/opengovsg/formsg/compare/v7.12.1...v7.12.2) (2026-04-23)


### Bug Fixes

* **ci:** rebuild non-release images (#9337) ([#9337](https://github.com/opengovsg/formsg/commit/565ca2452d3fbeaf954bc9c24b1c43d1c9ee7518))


### Chores

* remove redundant isSingleSub check to show toggle (#9336) ([#9336](https://github.com/opengovsg/formsg/commit/681ca477497848f2d32700ca087b9214de763ec0))

## [7.12.1](https://github.com/opengovsg/formsg/compare/v7.12.0...v7.12.1) (2026-04-22)


### Bug Fixes

* check for single submitter only if singpass is enabled (WIP)  (#9332) ([#9332](https://github.com/opengovsg/formsg/commit/5ec7b548580cad5f39b3ced30d69cde86dcd297d))

## [7.12.0](https://github.com/opengovsg/formsg/compare/v7.11.0...v7.12.0) (2026-04-22)


### Features

* **ci:** improve container build process v2 (#9317) ([#9317](https://github.com/opengovsg/formsg/commit/65fd6b72b4c78656f7c6908f1bd057bdb2de1a4f))


### Bug Fixes

* **frontend:** use formsgSdkMode in decryption worker (#9329) ([#9329](https://github.com/opengovsg/formsg/commit/f664335e37277fe5c4d28441684ce109a5ae013a))

## [7.11.0](https://github.com/opengovsg/formsg/compare/v7.10.0...v7.11.0) (2026-04-22)


### Features

* remove option descriptions from create form modal (#9324) ([#9324](https://github.com/opengovsg/formsg/commit/50ace6b636f98c0be2a9d0c7484feab517099110))


### Bug Fixes

* **ci:** ignore sdk bump commit ([b622dee](https://github.com/opengovsg/formsg/commit/b622deeb09b43278df31571ceddfee8e72b10238))


### Miscellaneous

* Merge pull request #9318 from opengovsg/feat/single-sub-mrf ([#9318](https://github.com/opengovsg/formsg/commit/b1c598270f21d43398988f947ba19911c02b667a))
* Merge pull request #9322 from opengovsg/fix/ci/ignore-sdk-bump-commit ([#9322](https://github.com/opengovsg/formsg/commit/aeb4b78e6b3c3c2e3325223b99851d51dbe0f9bf))

## [7.10.0](https://github.com/opengovsg/formsg/compare/v7.9.2...v7.10.0) (2026-04-20)


### Features

* remove forumsg link from FormSG (#9319) ([#9319](https://github.com/opengovsg/formsg/commit/545a5965061791690f315bc117fa48481581fbb3))

## [7.9.2](https://github.com/opengovsg/formsg/compare/v7.9.1...v7.9.2) (2026-04-16)


### Miscellaneous

* Merge pull request #9313 from opengovsg/release-al2 ([#9313](https://github.com/opengovsg/formsg/commit/41732190ff796e8d0bb10fbfea09cf6459547971))
* Merge pull request #9314 from opengovsg/fix/sdk/update-repository-provenance ([#9314](https://github.com/opengovsg/formsg/commit/13b992929b59b2bcbfae00e8a371fcfb4ac0087a))

## [7.9.1](https://github.com/opengovsg/formsg/compare/v7.9.0...v7.9.1) (2026-04-16)


### Bug Fixes

* **ci, sdk:** npm upgrade and publishing (#9311) ([#9311](https://github.com/opengovsg/formsg/commit/7b77273d4a195a67d422460a140244429f1ab80c))

## [7.9.0](https://github.com/opengovsg/formsg/compare/v7.8.0...v7.9.0) (2026-04-16)


### Features

* **sdk:** enable publishing (#9305) ([#9305](https://github.com/opengovsg/formsg/commit/7b48aa5e1dd65b8e38d6090e7a135fdeb5267e89))

## [7.8.0](https://github.com/opengovsg/formsg/compare/v7.7.0...v7.8.0) (2026-04-16)


### Features

* **frontend:** env-independent containers via runtime env loading (#9285) ([#9285](https://github.com/opengovsg/formsg/commit/1e52d267bca8ac3898f729fd03b68b760bc10822))
* **sdk:** bump axios 1.15.0 ([fb4d837](https://github.com/opengovsg/formsg/commit/fb4d8372a31ef0f38ebaf9e286efa17ddd9a8b72))


### Miscellaneous

* Merge pull request #9295 from opengovsg/fix/ci/update-stg-alt2-parameters ([#9295](https://github.com/opengovsg/formsg/commit/0260daac3558dc4f559acc60dbc4d5c2cfe132f7))
* Merge pull request #9300 from opengovsg/release-al2 ([#9300](https://github.com/opengovsg/formsg/commit/c03f3a4d15dc5a76d84bcbfb0bb47767314b8e36))
* Merge pull request #9302 from opengovsg/feat/sdk/bump-axios-1.15.0 ([#9302](https://github.com/opengovsg/formsg/commit/8c953573622292fe1e0fc35be712a403cd1aaf9d))
* Merge pull request #9304 from opengovsg/release-al2 ([#9304](https://github.com/opengovsg/formsg/commit/194a81603da220cd46d8f2e2aef25149c4e07380))

## [7.7.0](https://github.com/opengovsg/formsg/compare/v7.5.2...v7.7.0) (2026-04-15)


### Features

* email standardisation phase 1 (#9283) ([#9283](https://github.com/opengovsg/formsg/commit/179a82653c5c592a15dfcde8fa3dfdf9f2625343))
* mrf response limit v1.0 (#9282) ([#9282](https://github.com/opengovsg/formsg/commit/b37781e648d9fd771cb580b2c2546ad8a8c9aa54))


### Bug Fixes

* changes from fix/vertical-stack-email-template ([b9d37c3](https://github.com/opengovsg/formsg/commit/b9d37c3b5f3eaa7e84b3e703acab57acd425da80))
* remove preview for removed MrfWorkflowEmail template (#9299) ([#9299](https://github.com/opengovsg/formsg/commit/bcc56edfddb5befb04c0b03e2eabc0f13da44353))


### Chores

* bump version to 7.6.0 ([a7b4994](https://github.com/opengovsg/formsg/commit/a7b49941167870d580e10915def160b928921d10))
* use published mockpass image instead of building from source (#9296) ([#9296](https://github.com/opengovsg/formsg/commit/8821d00aa99d97f2f32f6a89370a3588d0c23c13))


### Miscellaneous

* Merge pull request #9298 from opengovsg/release-al2 ([#9298](https://github.com/opengovsg/formsg/commit/e31db15d48e229b787d889c33242552fa360f754))

## [7.6.0](https://github.com/opengovsg/formsg/compare/v7.5.2...v7.6.0) (2026-04-15)


### Features

* email standardisation phase 1 (#9283) ([#9283](https://github.com/opengovsg/formsg/commit/179a82653c5c592a15dfcde8fa3dfdf9f2625343))
* mrf response limit v1.0 (#9282) ([#9282](https://github.com/opengovsg/formsg/commit/b37781e648d9fd771cb580b2c2546ad8a8c9aa54))


### Bug Fixes

* remove preview for removed MrfWorkflowEmail template (#9299) ([#9299](https://github.com/opengovsg/formsg/commit/bcc56edfddb5befb04c0b03e2eabc0f13da44353))


### Chores

* use published mockpass image instead of building from source (#9296) ([#9296](https://github.com/opengovsg/formsg/commit/8821d00aa99d97f2f32f6a89370a3588d0c23c13))


### Miscellaneous

* Merge pull request #9298 from opengovsg/release-al2 ([#9298](https://github.com/opengovsg/formsg/commit/e31db15d48e229b787d889c33242552fa360f754))

## [7.5.2](https://github.com/opengovsg/formsg/compare/v7.5.1...v7.5.2) (2026-04-11)


### Bug Fixes

* **readme:** missing or incorrect set up commands in README.md (#9247) ([#9247](https://github.com/opengovsg/formsg/commit/8b5aa06aea0c009ce89707ea279e697222c572be))
* **security:** bump axios 1.15.0 (#9292) ([#9292](https://github.com/opengovsg/formsg/commit/05c981dd2c85ace6ec3d1d1ec3c29d2969c0ba4c))


### Dependencies

* **deps:** bump lodash from 4.17.21 to 4.18.1 in /scripts/20230317_whitespace_issue (#9275) ([#9275](https://github.com/opengovsg/formsg/commit/2b4646f8dfc97b739e0635393e97d66f767c3d30))

## [7.5.1](https://github.com/opengovsg/formsg/compare/v7.5.0...v7.5.1) (2026-04-08)


### Bug Fixes

* replace npx usage (#9287) ([#9287](https://github.com/opengovsg/formsg/commit/f72c8414684c983dbcbb96c00b6652e1b285c1a7))


### Miscellaneous

* Merge pull request #9286 from opengovsg/chore/revert-9276-container-build-process ([#9286](https://github.com/opengovsg/formsg/commit/1c8c6f493c38e88b6c1676cce8c11354c710412b))
* Merge pull request #9289 from opengovsg/release-al2 ([#9289](https://github.com/opengovsg/formsg/commit/ee2aa0fbd5e49d877cef90211083710c3bd237df))

## [7.5.0](https://github.com/opengovsg/formsg/compare/v7.4.5...v7.5.0) (2026-04-08)


### Features

* prune allow list (#9281) ([#9281](https://github.com/opengovsg/formsg/commit/ef838a8710dcb30f7073a2e74981f22ca2f34d21))


### Miscellaneous

* Merge pull request #9276 from opengovsg/feat/ci/improve-container-build-process ([#9276](https://github.com/opengovsg/formsg/commit/9101de2a0851b961c936573caebe908960a45941))
* Merge pull request #9280 from opengovsg/feat/pin-deps ([#9280](https://github.com/opengovsg/formsg/commit/7e0e9adeb1e46a98242048a9735d40d764b425ce))

## [7.4.5](https://github.com/opengovsg/formsg/compare/v7.4.4...v7.4.5) (2026-04-02)


### Bug Fixes

* **frontend:** keep empty attachment zip archives (#9271) ([#9271](https://github.com/opengovsg/formsg/commit/795f48856f97e1db3f8a46155d2af5065667900d))


### Miscellaneous

* Merge pull request #9265 from opengovsg/fix/all/enable-development-host-gateway ([#9265](https://github.com/opengovsg/formsg/commit/f68661092ab545e8c205fab3c6281dae66249b02))


### Builds

* merge 7.4.4 back to develop (#9270) ([#9270](https://github.com/opengovsg/formsg/commit/32f271c183b0acfcea7fba11d021b398ec0f2e35))

## [7.4.4](https://github.com/opengovsg/formsg/compare/v7.4.3...v7.4.4) (2026-04-01)


### Bug Fixes

* **frontend:** bulk download attachment behaviour (#9267) ([#9267](https://github.com/opengovsg/formsg/commit/45e97565ad9838693bc321edc67d6de24e43b044))


### Chores

* fix incorrect eswantini country name to eswatini (#9268) ([#9268](https://github.com/opengovsg/formsg/commit/0c762d5e57dcc3ce975ddbacc18912d9c02bd55f))

## [7.4.3](https://github.com/opengovsg/formsg/compare/v7.4.2...v7.4.3) (2026-04-01)


### Bug Fixes

* **all:** bump dependencies (#9256) ([#9256](https://github.com/opengovsg/formsg/commit/41eae6db642a7b7a17dd216832008a499fce6781))
* **backend:** pin node version 22.22.2 (#9263) ([#9263](https://github.com/opengovsg/formsg/commit/b7836306222a1940cc650549af5318fd83402920))


### Miscellaneous

* Merge pull request #9250 from opengovsg/docs/readme/deepwiki-official ([#9250](https://github.com/opengovsg/formsg/commit/b7ffae51a96c5ef477691cafa0fca01fd7950bd4))
* Merge pull request #9257 from opengovsg/release-al2 ([#9257](https://github.com/opengovsg/formsg/commit/4584acc047a4649c22ccb6b1da9b5474adab3b16))

## [7.4.2](https://github.com/opengovsg/formsg/compare/v7.4.1...v7.4.2) (2026-03-31)


### Bug Fixes

* **backend:** improve data flow (#9253) ([#9253](https://github.com/opengovsg/formsg/commit/ec2400fca9364997195d3bec3b32df98838ae9ef))

## [7.4.1](https://github.com/opengovsg/formsg/compare/v7.4.0...v7.4.1) (2026-03-30)


### Bug Fixes

* **all:** bump node 22.22.2 (#9245) ([#9245](https://github.com/opengovsg/formsg/commit/ccfd397960546d1985112ecfbafa666ef3a18ddd))
* **backend:** enable frontend assets caching (#9244) ([#9244](https://github.com/opengovsg/formsg/commit/9f17d221c20eae31d00b98dc656953c16e513e1e))


### Miscellaneous

* Merge pull request #9243 from opengovsg/fix/use-template-emails ([#9243](https://github.com/opengovsg/formsg/commit/9e45f297f9a13c118448a91cad2202f501ef5067))

## [7.4.0](https://github.com/opengovsg/formsg/compare/v7.3.0...v7.4.0) (2026-03-26)


### Features

* **sdk:** migrate sdk monorepo (#9221) ([#9221](https://github.com/opengovsg/formsg/commit/0e7e721429f22737b980adb8ec03bd915b4562ff))


### Bug Fixes

* **ci:** include sdk build in dockerfile (#9240) ([#9240](https://github.com/opengovsg/formsg/commit/c8fd4ee01c1ccb30bdbe19fa3f5287aa581c37ee))

## [7.3.0](https://github.com/opengovsg/formsg/compare/v7.2.0...v7.3.0) (2026-03-26)


### Features

* **backend, shared:** default admin email mrf (#9228) ([#9228](https://github.com/opengovsg/formsg/commit/894a87539fc517808a3bdf5c92fd8357d5074a03))


### Bug Fixes

* **frontend:** pdf bulk download progress modal janks (#9216) ([#9216](https://github.com/opengovsg/formsg/commit/e3c3478bb282aa0567cc68847c5aeeeff5f63881))

## [7.2.0](https://github.com/opengovsg/formsg/compare/v7.1.1...v7.2.0) (2026-03-24)


### Features

* **backend:** add forms top up (#9229) ([#9229](https://github.com/opengovsg/formsg/commit/147c59200fe0efa6eab37df8956d22fc8e151380))

## [7.1.1](https://github.com/opengovsg/formsg/compare/v7.1.0...v7.1.1) (2026-03-23)


### Miscellaneous

* Merge pull request #9230 from opengovsg/feat/bump-versions ([#9230](https://github.com/opengovsg/formsg/commit/2c9a1d9f0f45286fa583d1a6970ebe8a4b183cb4))

## [7.1.0](https://github.com/opengovsg/formsg/compare/v7.0.0...v7.1.0) (2026-03-19)


### Features

* **frontend:** add savedraft beta badge (#9219) ([#9219](https://github.com/opengovsg/formsg/commit/bc5fb09db89d70815f025f775953aaae622bbcce))
* **frontend:** vertically stack save draft and submission buttons on mobile (#9223) ([#9223](https://github.com/opengovsg/formsg/commit/85480b7393afc4b616630712b71683df7282eb12))


### Bug Fixes

* **frontend:** save draft header hover style (#9218) ([#9218](https://github.com/opengovsg/formsg/commit/e63da574ae2b1bf28d773472ce2bdadd0ccb1ca9))


### Chores

* remove eslint cache generation (#9222) ([#9222](https://github.com/opengovsg/formsg/commit/4ed1b924fded6fc72078305bd620de15e4a82768))


### Miscellaneous

* Merge pull request #9214 from opengovsg/chore/fix-lint-staged ([#9214](https://github.com/opengovsg/formsg/commit/3fa23f0ddd9f35ee90c2862c7d948641d9b630e9))
* Merge pull request #9220 from opengovsg/fix/signatures-bug ([#9220](https://github.com/opengovsg/formsg/commit/05d7dd66d460a09c076bb8f22e21b4ff99e1e13f))

## [7.0.0](https://github.com/opengovsg/formsg/compare/v6.313.0...v7.0.0) (2026-03-17)


### ⚠ BREAKING CHANGE

* setup monorepo (phase 2) (#9168)

### Features

* setup monorepo (phase 2) (#9168) ([#9168](https://github.com/opengovsg/formsg/commit/6aa8c4664464c99524e32e66b3cb2ff6dfc7a5ba))

### Changelog

All notable changes to this project will be documented in this file. Dates are displayed in UTC.

Generated by [`auto-changelog`](https://github.com/CookPete/auto-changelog).

#### [v6.313.0](https://github.com/opengovsg/FormSG/compare/v6.312.0...v6.313.0)

- fix: email passing validation [`#9188`](https://github.com/opengovsg/FormSG/pull/9188)
- build: merge release v6.312.0 into dev [`#9177`](https://github.com/opengovsg/FormSG/pull/9177)
- build: release v6.312.0 [`#9175`](https://github.com/opengovsg/FormSG/pull/9175)

#### [v6.312.0](https://github.com/opengovsg/FormSG/compare/v6.311.0...v6.312.0)

> 5 March 2026

- feat: monorepo phase 1 - migrate npm to pnpm [`#9166`](https://github.com/opengovsg/FormSG/pull/9166)
- build: merge release v6.311.0 back to develop [`#9150`](https://github.com/opengovsg/FormSG/pull/9150)
- build: release v6.311.0 [`#9149`](https://github.com/opengovsg/FormSG/pull/9149)
- chore: bump version to v6.312.0 [`3709e7b`](https://github.com/opengovsg/FormSG/commit/3709e7bf423536da74ea03a9f841b4517088b3bf)

#### [v6.311.0](https://github.com/opengovsg/FormSG/compare/v6.310.0...v6.311.0)

> 26 February 2026

- build: merge release v6.310.0 back to develop [`#9148`](https://github.com/opengovsg/FormSG/pull/9148)
- chore(cleanup): remove puppeteer from backend and cleanup unused local pdf generation [`#9146`](https://github.com/opengovsg/FormSG/pull/9146)
- build: release v6.310.0 [`#9147`](https://github.com/opengovsg/FormSG/pull/9147)
- build(deps): bump rollup from 4.24.0 to 4.59.0 in /frontend [`#9145`](https://github.com/opengovsg/FormSG/pull/9145)
- build(deps): bump basic-ftp from 5.0.5 to 5.2.0 in /serverless/pdf-gen-sparticuz [`#9140`](https://github.com/opengovsg/FormSG/pull/9140)
- chore: bump version to v6.311.0 [`948be25`](https://github.com/opengovsg/FormSG/commit/948be251ff03ea628bea38dfc7dcfe18fe72f4f0)

#### [v6.310.0](https://github.com/opengovsg/FormSG/compare/v6.309.0...v6.310.0)

> 26 February 2026

- fix: prune hidden logic fields from email data field (part 3/3 of standardize email payload hidden fields) [`#9129`](https://github.com/opengovsg/FormSG/pull/9129)
- feat: remove unused coveralls [`#9143`](https://github.com/opengovsg/FormSG/pull/9143)
- build: merge v6.309.0 back to develop [`#9144`](https://github.com/opengovsg/FormSG/pull/9144)
- build: release v6.309.0 [`#9142`](https://github.com/opengovsg/FormSG/pull/9142)
- chore: bump version to v6.310.0 [`f37be75`](https://github.com/opengovsg/FormSG/commit/f37be7567f5e0b3d228fd4aec7350982af3b1aa5)

#### [v6.309.0](https://github.com/opengovsg/FormSG/compare/v6.308.0...v6.309.0)

> 26 February 2026

- fix: enforce singpass mrf first step [`#9139`](https://github.com/opengovsg/FormSG/pull/9139)
- build: merge release v6.308.0 back to develop [`#9138`](https://github.com/opengovsg/FormSG/pull/9138)
- build: release v6.308.0 [`#9136`](https://github.com/opengovsg/FormSG/pull/9136)
- chore: bump version to v6.309.0 [`588cebf`](https://github.com/opengovsg/FormSG/commit/588cebf349ca1030613ea7e73aa2b14c6e4993c2)

#### [v6.308.0](https://github.com/opengovsg/FormSG/compare/v6.307.0...v6.308.0)

> 25 February 2026

- chore: remove singpass mrf flags [`#9135`](https://github.com/opengovsg/FormSG/pull/9135)
- feat: replace admin email data type with generic email data type  (part 2/3 of standardize email payload hidden fields) [`#9128`](https://github.com/opengovsg/FormSG/pull/9128)
- feat: remove deprecated autoreply (part 1/3 of standardize email payload hidden fields) [`#9126`](https://github.com/opengovsg/FormSG/pull/9126)
- build: merge release v6.307.0 back to develop [`#9134`](https://github.com/opengovsg/FormSG/pull/9134)
- build: release v6.307.0 [`#9133`](https://github.com/opengovsg/FormSG/pull/9133)
- chore: bump version to v6.308.0 [`e58eb98`](https://github.com/opengovsg/FormSG/commit/e58eb9880f5689f75d5610491ccff48948fa65d9)

#### [v6.307.0](https://github.com/opengovsg/FormSG/compare/v6.306.0...v6.307.0)

> 25 February 2026

- feat: remove unused axios from virus-scanner-guardduty [`#9132`](https://github.com/opengovsg/FormSG/pull/9132)
- build(deps): bump qs from 6.14.1 to 6.14.2 in /serverless/virus-scanner-guardduty [`#9114`](https://github.com/opengovsg/FormSG/pull/9114)
- chore(deps-dev): bump @types/lodash from 4.17.23 to 4.17.24 in /shared [`#9123`](https://github.com/opengovsg/FormSG/pull/9123)
- build(deps): bump bn.js in /frontend [`#9130`](https://github.com/opengovsg/FormSG/pull/9130)
- build(deps): bump jspdf from 4.1.0 to 4.2.0 in /frontend [`#9122`](https://github.com/opengovsg/FormSG/pull/9122)
- fix(deps): bump bn.js from 4.12.0 to 4.12.3 [`#9131`](https://github.com/opengovsg/FormSG/pull/9131)
- build: merge release v6.306.0 back to develop [`#9125`](https://github.com/opengovsg/FormSG/pull/9125)
- build: release v6.306.0 [`#9124`](https://github.com/opengovsg/FormSG/pull/9124)
- chore: bump version to v6.307.0 [`9976ebe`](https://github.com/opengovsg/FormSG/commit/9976ebe2b13dea628269e518362cb7f9d308c7fb)

#### [v6.306.0](https://github.com/opengovsg/FormSG/compare/v6.305.0...v6.306.0)

> 24 February 2026

- fix: bug fix for singpass mrf 2+ step email OTPs  [`#9067`](https://github.com/opengovsg/FormSG/pull/9067)
- fix: use form theme colors for buttons and verification box [`#9082`](https://github.com/opengovsg/FormSG/pull/9082)
- build: merge v6.305.0 back to develop [`#9120`](https://github.com/opengovsg/FormSG/pull/9120)
- build: release v6.305.0 [`#9119`](https://github.com/opengovsg/FormSG/pull/9119)
- chore: bump version to v6.306.0 [`1155f56`](https://github.com/opengovsg/FormSG/commit/1155f565a7f5655fa70f8ca9082061270917e041)
- fix(serverless): disable build attestations [`a7ad2fc`](https://github.com/opengovsg/FormSG/commit/a7ad2fcd61f66c8bfbfeedfb7774efb042240a93)

#### [v6.305.0](https://github.com/opengovsg/FormSG/compare/v6.304.0...v6.305.0)

> 19 February 2026

- fix(deps): bump axios from 1.8.3 to 1.13.5 [`#9092`](https://github.com/opengovsg/FormSG/pull/9092)
- build(deps): bump axios from 1.12.2 to 1.13.5 in /frontend [`#9102`](https://github.com/opengovsg/FormSG/pull/9102)
- fix(deps): bump libphonenumber-js from 1.12.36 to 1.12.37 in /shared [`#9115`](https://github.com/opengovsg/FormSG/pull/9115)
- feat: update pdf filenames for local pdf gen and email attachment [`#9110`](https://github.com/opengovsg/FormSG/pull/9110)
- build: merge release v6.304.0 back to develop [`#9112`](https://github.com/opengovsg/FormSG/pull/9112)
- build: release v6.304.0 [`#9111`](https://github.com/opengovsg/FormSG/pull/9111)
- chore: bump version to v6.305.0 [`85dc03e`](https://github.com/opengovsg/FormSG/commit/85dc03efd912805c70661ef05fb81f575061ac23)

#### [v6.304.0](https://github.com/opengovsg/FormSG/compare/v6.303.1...v6.304.0)

> 12 February 2026

- feat: Update copy for workflow approval toggle [`#9021`](https://github.com/opengovsg/FormSG/pull/9021)
- feat: customize login page arrangement on mobile [`#9078`](https://github.com/opengovsg/FormSG/pull/9078)
- build: merge release v6.303.1 back to develop [`#9109`](https://github.com/opengovsg/FormSG/pull/9109)
- build: release v6.303.1 [`#9108`](https://github.com/opengovsg/FormSG/pull/9108)
- chore: bump version to v6.304.0 [`7245450`](https://github.com/opengovsg/FormSG/commit/72454502a20088b1c1ed6f1b87156ef59de55fca)

#### [v6.303.1](https://github.com/opengovsg/FormSG/compare/v6.303.0...v6.303.1)

> 11 February 2026

- build: release v6.303.0 [`#9107`](https://github.com/opengovsg/FormSG/pull/9107)
- chore: bump version to v6.303.1 [`e4a557c`](https://github.com/opengovsg/FormSG/commit/e4a557c358178c8446bf617b838d0cbe6baf8490)
- fix: changes from hotfix/fix-fe-lint [`de28cfb`](https://github.com/opengovsg/FormSG/commit/de28cfbb66ee09d750c7a8fbe2f3d8a39d428570)

#### [v6.303.0](https://github.com/opengovsg/FormSG/compare/v6.302.0...v6.303.0)

> 11 February 2026

- build: merge v6.302.0 back to develop [`#9104`](https://github.com/opengovsg/FormSG/pull/9104)
- fix: modal progress bar does not reflect pdf generation time [`#9106`](https://github.com/opengovsg/FormSG/pull/9106)
- build: release v6.302.0 [`#9103`](https://github.com/opengovsg/FormSG/pull/9103)
- chore: bump version to v6.303.0 [`cc6ec98`](https://github.com/opengovsg/FormSG/commit/cc6ec984af086124cbfb5c996ded7cf2d7b07346)

#### [v6.302.0](https://github.com/opengovsg/FormSG/compare/v6.301.1...v6.302.0)

> 11 February 2026

- fix(deps): bump next from 15.5.9 to 15.5.12 [`#9081`](https://github.com/opengovsg/FormSG/pull/9081)
- chore(deps): bump next from 15.5.9 to 15.5.12 in /react-email-preview [`#9080`](https://github.com/opengovsg/FormSG/pull/9080)
- chore(deps-dev): bump prettier from 3.7.4 to 3.8.1 in /shared [`#9079`](https://github.com/opengovsg/FormSG/pull/9079)
- fix(deps): bump libphonenumber-js from 1.12.33 to 1.12.36 in /shared [`#9066`](https://github.com/opengovsg/FormSG/pull/9066)
- chore(deps-dev): bump node-mocks-http from 1.16.2 to 1.17.2 [`#8800`](https://github.com/opengovsg/FormSG/pull/8800)
- build: merge v6.301.1 back to develop [`#9101`](https://github.com/opengovsg/FormSG/pull/9101)
- build: release v6.301.1 [`#9100`](https://github.com/opengovsg/FormSG/pull/9100)
- fix(import): auth wogad utils request [`#9097`](https://github.com/opengovsg/FormSG/pull/9097)
- chore: bump version to v6.302.0 [`9bc31b8`](https://github.com/opengovsg/FormSG/commit/9bc31b8d497074506154863f4e40f8d904d1fbdf)

#### [v6.301.1](https://github.com/opengovsg/FormSG/compare/v6.301.0...v6.301.1)

> 10 February 2026

- build: release v6.301.0 [`#9095`](https://github.com/opengovsg/FormSG/pull/9095)
- chore: bump version to v6.301.1 [`683113b`](https://github.com/opengovsg/FormSG/commit/683113b1cc9e2260454ee8e7d17114416da65874)
- chore: bump version to v6.301.0 [`5376446`](https://github.com/opengovsg/FormSG/commit/5376446822889b9ca422d7f23a3e1302108467fe)
- fix: changes from hotfix/import/auth-wogad-utils-request [`3647b7f`](https://github.com/opengovsg/FormSG/commit/3647b7f45c23548f80d57be808d20290e45dce23)

#### [v6.301.0](https://github.com/opengovsg/FormSG/compare/v6.300.0...v6.301.0)

> 10 February 2026

- fix(import): auth wogad utils request [`#9097`](https://github.com/opengovsg/FormSG/pull/9097)
- fix: update wogad error messages [`#9096`](https://github.com/opengovsg/FormSG/pull/9096)
- feat: add logs to wogad controller [`#9094`](https://github.com/opengovsg/FormSG/pull/9094)
- build: merge release v6.300.0 to develop [`#9093`](https://github.com/opengovsg/FormSG/pull/9093)
- build: release v6.300.0 [`#9089`](https://github.com/opengovsg/FormSG/pull/9089)
- chore: bump version to v6.301.0 [`0037a62`](https://github.com/opengovsg/FormSG/commit/0037a62502630139af37f8930662a026a948bdca)

#### [v6.300.0](https://github.com/opengovsg/FormSG/compare/v6.299.0...v6.300.0)

> 10 February 2026

- feat: support WOG AD authentication [`#9053`](https://github.com/opengovsg/FormSG/pull/9053)
- feat: remove disable form activation if mrf form has respondent copy [`#9090`](https://github.com/opengovsg/FormSG/pull/9090)
- feat: send emails on no workflow [`#9087`](https://github.com/opengovsg/FormSG/pull/9087)
- feat: add bulk download usage logs [`#9088`](https://github.com/opengovsg/FormSG/pull/9088)
- build: merge release v6.299.0 into develop [`#9086`](https://github.com/opengovsg/FormSG/pull/9086)
- feat: add label to myinfo fields in workflow step [`#9083`](https://github.com/opengovsg/FormSG/pull/9083)
- build: release v6.299.0 [`#9085`](https://github.com/opengovsg/FormSG/pull/9085)
- chore: bump version to v6.300.0 [`4ac06b0`](https://github.com/opengovsg/FormSG/commit/4ac06b0aabda614a70c78de5526e7a6ebea0df16)

#### [v6.299.0](https://github.com/opengovsg/FormSG/compare/v6.298.0...v6.299.0)

> 9 February 2026

- fix(bulk-pdf-download): disable next button if no download options selected (part 9) [`#9084`](https://github.com/opengovsg/FormSG/pull/9084)
- feat(bulk-local-pdf): add download pdf bulk support (part 8) [`#8985`](https://github.com/opengovsg/FormSG/pull/8985)
- feat: revert @aws-sdk/client-lambda dep bump [`#9077`](https://github.com/opengovsg/FormSG/pull/9077)
- chore(deps-dev): bump prettier from 3.6.2 to 3.7.4 in /shared [`#8940`](https://github.com/opengovsg/FormSG/pull/8940)
- fix(deps): bump @smithy/config-resolver and @aws-sdk/client-lambda [`#9030`](https://github.com/opengovsg/FormSG/pull/9030)
- build: merge v6.298.0 back to develop [`#9076`](https://github.com/opengovsg/FormSG/pull/9076)
- build: release v6.298.0 [`#9074`](https://github.com/opengovsg/FormSG/pull/9074)
- chore: bump version to v6.299.0 [`ecdfeae`](https://github.com/opengovsg/FormSG/commit/ecdfeaec64ba6626eaf48518b54a9ca6e0c541f2)

#### [v6.298.0](https://github.com/opengovsg/FormSG/compare/v6.297.0...v6.298.0)

> 5 February 2026

- build(deps): bump jspdf from 4.0.0 to 4.1.0 in /frontend [`#9069`](https://github.com/opengovsg/FormSG/pull/9069)
- feat: Switch issues and reviews positions under the results' feedback tab [`#8976`](https://github.com/opengovsg/FormSG/pull/8976)
- build: merge release v6.297.0 back to develop [`#9073`](https://github.com/opengovsg/FormSG/pull/9073)
- build: release v6.297.0 [`#9072`](https://github.com/opengovsg/FormSG/pull/9072)
- chore: bump version to v6.298.0 [`31809b4`](https://github.com/opengovsg/FormSG/commit/31809b4cd76927a8f43f1efac679ed9323c724e3)

#### [v6.297.0](https://github.com/opengovsg/FormSG/compare/v6.296.0...v6.297.0)

> 4 February 2026

- feat: move guardduty scan check timings to env config [`#9071`](https://github.com/opengovsg/FormSG/pull/9071)
- build: merge release v6.296.0 back to develop [`#9062`](https://github.com/opengovsg/FormSG/pull/9062)
- build: release v6.296.0 [`#9061`](https://github.com/opengovsg/FormSG/pull/9061)
- chore: bump version to v6.297.0 [`ddeba5b`](https://github.com/opengovsg/FormSG/commit/ddeba5b2b426d987cebab94196f1abe3c1475160)

#### [v6.296.0](https://github.com/opengovsg/FormSG/compare/v6.295.0...v6.296.0)

> 27 January 2026

- fix(deps): bump lodash from 4.17.21 to 4.17.23 in /shared [`#9059`](https://github.com/opengovsg/FormSG/pull/9059)
- chore(deps-dev): bump @types/lodash from 4.17.21 to 4.17.23 in /shared [`#9036`](https://github.com/opengovsg/FormSG/pull/9036)
- build(deps): bump html2pdf.js from 0.12.1 to 0.14.0 in /frontend [`#9044`](https://github.com/opengovsg/FormSG/pull/9044)
- chore(deps-dev): bump eslint-plugin-prettier from 5.5.4 to 5.5.5 in /shared [`#9045`](https://github.com/opengovsg/FormSG/pull/9045)
- build: merge release v6.295.0 back to develop [`#9055`](https://github.com/opengovsg/FormSG/pull/9055)
- feat: remove red dot from forumsg nav bar link [`#9054`](https://github.com/opengovsg/FormSG/pull/9054)
- build: release v6.295.0 [`#9047`](https://github.com/opengovsg/FormSG/pull/9047)
- chore(deps-dev): bump eslint-plugin-prettier in /shared [`7a11abf`](https://github.com/opengovsg/FormSG/commit/7a11abfe7f9340b5e1d93334edc8854c54b98751)
- chore: bump version to v6.296.0 [`a273768`](https://github.com/opengovsg/FormSG/commit/a273768c646187d0d714c09a21c5efe752133b8c)

#### [v6.295.0](https://github.com/opengovsg/FormSG/compare/v6.294.0...v6.295.0)

> 15 January 2026

- feat: standardize to node v22.22 [`#9046`](https://github.com/opengovsg/FormSG/pull/9046)
- build: merge release v6.294.0 back to develop [`#9043`](https://github.com/opengovsg/FormSG/pull/9043)
- build: release v6.294.0 [`#9042`](https://github.com/opengovsg/FormSG/pull/9042)
- chore: bump version to v6.295.0 [`39642cf`](https://github.com/opengovsg/FormSG/commit/39642cfe71f4e2fc3160c10ec2098c65065d3ed9)

#### [v6.294.0](https://github.com/opengovsg/FormSG/compare/v6.293.0...v6.294.0)

> 14 January 2026

- feat: expose growthbook attributes on admin nav bar [`#9041`](https://github.com/opengovsg/FormSG/pull/9041)
- build: merge release v6.293.0 back to develop [`#9040`](https://github.com/opengovsg/FormSG/pull/9040)
- build: release v6.293.0 [`#9039`](https://github.com/opengovsg/FormSG/pull/9039)
- chore: bump version to v6.294.0 [`e89d02a`](https://github.com/opengovsg/FormSG/commit/e89d02ab07f65bb98c5f3b9ce95f0133ad65da2f)

#### [v6.293.0](https://github.com/opengovsg/FormSG/compare/v6.292.0...v6.293.0)

> 13 January 2026

- feat: add forumsg link [`#9037`](https://github.com/opengovsg/FormSG/pull/9037)
- build: merge release v6.292.0 back to develop [`#9034`](https://github.com/opengovsg/FormSG/pull/9034)
- build: release v6.292.0 [`#9033`](https://github.com/opengovsg/FormSG/pull/9033)
- chore: bump version to v6.293.0 [`a829b16`](https://github.com/opengovsg/FormSG/commit/a829b1696b957da25c63600080d42fb086121dfb)

#### [v6.292.0](https://github.com/opengovsg/FormSG/compare/v6.291.0...v6.292.0)

> 9 January 2026

- fix: bump react router dom version to 6.30.3 [`#9032`](https://github.com/opengovsg/FormSG/pull/9032)
- build: merge v6.291.0 back to develop [`#9028`](https://github.com/opengovsg/FormSG/pull/9028)
- build: release v6.291.0 [`#9027`](https://github.com/opengovsg/FormSG/pull/9027)
- chore: bump version to v6.292.0 [`021ca0b`](https://github.com/opengovsg/FormSG/commit/021ca0b5f010fa9da5fe823ea6d82bac1e486040)

#### [v6.291.0](https://github.com/opengovsg/FormSG/compare/v6.290.0...v6.291.0)

> 6 January 2026

- feat(local-bulk-pdf): split csv and attachment bulk download via checkbox selection (part 7) [`#8996`](https://github.com/opengovsg/FormSG/pull/8996)
- feat(bulk-local-pdf): decouple bulk download options in decryption worker (part 6) [`#8993`](https://github.com/opengovsg/FormSG/pull/8993)
- build: release v6.290.0 back to develop [`#9026`](https://github.com/opengovsg/FormSG/pull/9026)
- build: release v6.290.0 [`#9025`](https://github.com/opengovsg/FormSG/pull/9025)
- chore: bump version to v6.291.0 [`47655cd`](https://github.com/opengovsg/FormSG/commit/47655cdda65fc37cd55a28ba9646b76df382ec62)

#### [v6.290.0](https://github.com/opengovsg/FormSG/compare/v6.289.0...v6.290.0)

> 6 January 2026

- build(deps): bump qs from 6.14.0 to 6.14.1 in /serverless/virus-scanner-guardduty [`#9023`](https://github.com/opengovsg/FormSG/pull/9023)
- build(deps): bump qs and express in /frontend [`#9022`](https://github.com/opengovsg/FormSG/pull/9022)
- feat: remove signature field feature flag [`#9024`](https://github.com/opengovsg/FormSG/pull/9024)
- build: merge v6.289.0 back to develop [`#9020`](https://github.com/opengovsg/FormSG/pull/9020)
- build: release v6.289.0 [`#9019`](https://github.com/opengovsg/FormSG/pull/9019)
- chore: bump version to v6.290.0 [`1ac623a`](https://github.com/opengovsg/FormSG/commit/1ac623a6025a7af93df220bcd45623abedf4e9e5)

#### [v6.289.0](https://github.com/opengovsg/FormSG/compare/v6.288.0...v6.289.0)

> 30 December 2025

- feat(bulk-local-pdf): minor decrypt into csv refactors (part 5)  [`#8991`](https://github.com/opengovsg/FormSG/pull/8991)
- fix(bulk-local-pdf): parallel local response decryption with web workers (part 4)  [`#8990`](https://github.com/opengovsg/FormSG/pull/8990)
- build: merge release v6.288.0 back to develop [`#9016`](https://github.com/opengovsg/FormSG/pull/9016)
- build: release v6.288.0 [`#9015`](https://github.com/opengovsg/FormSG/pull/9015)
- chore: bump version to v6.289.0 [`e4669e0`](https://github.com/opengovsg/FormSG/commit/e4669e0ef79ce890d615d474c45f6daa0f5542a2)

#### [v6.288.0](https://github.com/opengovsg/FormSG/compare/v6.287.0...v6.288.0)

> 23 December 2025

- feat(bulk-local-pdf): abstract out attachment downloads (part 3) [`#8987`](https://github.com/opengovsg/FormSG/pull/8987)
- fix: masthead alignment  [`#9014`](https://github.com/opengovsg/FormSG/pull/9014)
- build(deps-dev): bump storybook from 8.6.12 to 8.6.15 in /react-email-preview [`#9006`](https://github.com/opengovsg/FormSG/pull/9006)
- fix(deps): bump validator from 13.15.23 to 13.15.26 in /shared [`#9004`](https://github.com/opengovsg/FormSG/pull/9004)
- fix(deps): bump libphonenumber-js from 1.12.31 to 1.12.33 in /shared [`#9007`](https://github.com/opengovsg/FormSG/pull/9007)
- build: merge release v6.287.0 back to develop [`#9012`](https://github.com/opengovsg/FormSG/pull/9012)
- build: release v6.287.0 [`#9011`](https://github.com/opengovsg/FormSG/pull/9011)
- chore: bump version to v6.288.0 [`ec6e6bf`](https://github.com/opengovsg/FormSG/commit/ec6e6bf2cc29ff11916a20beafa33985b1c5acd1)

#### [v6.287.0](https://github.com/opengovsg/FormSG/compare/v6.286.0...v6.287.0)

> 22 December 2025

- feat(bulk-local-pdf): remove faster downloads (part 2) [`#8988`](https://github.com/opengovsg/FormSG/pull/8988)
- fix: bug where 0 helper text is rendered when no prompt [`#9010`](https://github.com/opengovsg/FormSG/pull/9010)
- feat(bulk-local-pdf): replace pdf generation with html2pdf (part 0, anytime before part 8) [`#8982`](https://github.com/opengovsg/FormSG/pull/8982)
- build: merge release v6.286.0 back to develop [`#9009`](https://github.com/opengovsg/FormSG/pull/9009)
- build: release v6.286.0 [`#9008`](https://github.com/opengovsg/FormSG/pull/9008)
- chore: bump version to v6.287.0 [`ba6ad8d`](https://github.com/opengovsg/FormSG/commit/ba6ad8d97d1524273d521ae98a1230813b84bf8a)

#### [v6.286.0](https://github.com/opengovsg/FormSG/compare/v6.285.0...v6.286.0)

> 22 December 2025

- fix: enhance character counter validation in MagicFormBuilderPromptModal   [`#8965`](https://github.com/opengovsg/FormSG/pull/8965)
- feat(bulk-local-pdf): abstract out decryption function (part 1) [`#8986`](https://github.com/opengovsg/FormSG/pull/8986)
- build: merge v6.285.0 back to develop [`#9003`](https://github.com/opengovsg/FormSG/pull/9003)
- build: release v6.285.0 [`#9002`](https://github.com/opengovsg/FormSG/pull/9002)
- chore: bump version to v6.286.0 [`85c9f4a`](https://github.com/opengovsg/FormSG/commit/85c9f4a8c3b02d01cc39edffbb88c010ea3a0acd)

#### [v6.285.0](https://github.com/opengovsg/FormSG/compare/v6.284.0...v6.285.0)

> 18 December 2025

- fix: update dd env production [`#8997`](https://github.com/opengovsg/FormSG/pull/8997)
- fix: mrf respondent copy email body line breaks [`#9001`](https://github.com/opengovsg/FormSG/pull/9001)
- build: merge v6.284.0 back to develop [`#8999`](https://github.com/opengovsg/FormSG/pull/8999)
- chore: bump version to v6.285.0 [`1fa2937`](https://github.com/opengovsg/FormSG/commit/1fa2937a7675ee3b320fec6ac42d500c14e8816a)
- Merge pull request #8998 from opengovsg/release_v6.284.0 [`b8d3382`](https://github.com/opengovsg/FormSG/commit/b8d3382ad809dace540b1315f93f2d625b92a804)

#### [v6.284.0](https://github.com/opengovsg/FormSG/compare/v6.283.0...v6.284.0)

> 17 December 2025

- chore: bump libphonenumber-js 1.12.31 [`#8969`](https://github.com/opengovsg/FormSG/pull/8969)
- fix: allow singpass mrf if auth type is defined [`#8971`](https://github.com/opengovsg/FormSG/pull/8971)
- feat: add template_form_id to form level metadata [`#8979`](https://github.com/opengovsg/FormSG/pull/8979)
- feat: add agency to gb attributes [`#8989`](https://github.com/opengovsg/FormSG/pull/8989)
- build: merge release v6.283.0 back to develop [`#8995`](https://github.com/opengovsg/FormSG/pull/8995)
- build: release v6.283.0 [`#8994`](https://github.com/opengovsg/FormSG/pull/8994)
- chore: bump version to v6.284.0 [`627076c`](https://github.com/opengovsg/FormSG/commit/627076c5f7c96d84ccc8b9e1dc3160883346f106)

#### [v6.283.0](https://github.com/opengovsg/FormSG/compare/v6.282.0...v6.283.0)

> 17 December 2025

- feat: add admin pdf copy for storage mode [`#8950`](https://github.com/opengovsg/FormSG/pull/8950)
- feat: add admin pdf copy for mrf [`#8949`](https://github.com/opengovsg/FormSG/pull/8949)
- build: merge v6.282.0 to develop [`#8983`](https://github.com/opengovsg/FormSG/pull/8983)
- feat: update signature clear button to clear variant [`#8974`](https://github.com/opengovsg/FormSG/pull/8974)
- chore: Update recaptcha copy on settings to make it comprehensible for new admins [`#8975`](https://github.com/opengovsg/FormSG/pull/8975)
- build: release v6.282.0 [`#8981`](https://github.com/opengovsg/FormSG/pull/8981)
- chore: bump version to v6.283.0 [`0c70576`](https://github.com/opengovsg/FormSG/commit/0c70576dcbaefbfb1d7b76478b2bcb3bc6ce4ee5)

#### [v6.282.0](https://github.com/opengovsg/FormSG/compare/v6.281.0...v6.282.0)

> 12 December 2025

- fix(deps): bump next from 15.5.7 to 15.5.9 [`#8978`](https://github.com/opengovsg/FormSG/pull/8978)
- build: merge v6.281.0 back to develop [`#8973`](https://github.com/opengovsg/FormSG/pull/8973)
- fix(security): update next 15.5.9 [`#8980`](https://github.com/opengovsg/FormSG/pull/8980)
- build: release v6.281.0 [`#8972`](https://github.com/opengovsg/FormSG/pull/8972)
- chore: bump version to v6.282.0 [`f6b430d`](https://github.com/opengovsg/FormSG/commit/f6b430de68147c04eec3088b36cee3f7d7786e0d)

#### [v6.281.0](https://github.com/opengovsg/FormSG/compare/v6.280.0...v6.281.0)

> 11 December 2025

- chore: Update Myinfo casing to be consistent [`#8966`](https://github.com/opengovsg/FormSG/pull/8966)
- build: merge v6.280.0 back to develop [`#8968`](https://github.com/opengovsg/FormSG/pull/8968)
- chore: Update MOM ART self swab demo form on landing page [`#8967`](https://github.com/opengovsg/FormSG/pull/8967)
- build: release v6.280.0 [`#8964`](https://github.com/opengovsg/FormSG/pull/8964)
- chore: bump version to v6.281.0 [`414d03c`](https://github.com/opengovsg/FormSG/commit/414d03cf446288ea7a747835954bb95946809887)

#### [v6.280.0](https://github.com/opengovsg/FormSG/compare/v6.279.0...v6.280.0)

> 10 December 2025

- feat: encapsulate data pdf formatting [`#8948`](https://github.com/opengovsg/FormSG/pull/8948)
- build: merge v6.279.0 back to develop [`#8963`](https://github.com/opengovsg/FormSG/pull/8963)
- build: release v6.279.0 [`#8962`](https://github.com/opengovsg/FormSG/pull/8962)
- chore: bump version to v6.280.0 [`5006792`](https://github.com/opengovsg/FormSG/commit/50067921c17319d00a493f1a3bdb10eec3eed8f0)

#### [v6.279.0](https://github.com/opengovsg/FormSG/compare/v6.278.1...v6.279.0)

> 10 December 2025

- feat: add button ogp-spinner [`#8945`](https://github.com/opengovsg/FormSG/pull/8945)
- feat: add ogp logo header [`#8954`](https://github.com/opengovsg/FormSG/pull/8954)
- feat: add ogp-awareness components [`#8960`](https://github.com/opengovsg/FormSG/pull/8960)
- build: merge v6.278.1 back to develop [`#8958`](https://github.com/opengovsg/FormSG/pull/8958)
- build: release v6.278.1 [`#8957`](https://github.com/opengovsg/FormSG/pull/8957)
- build: merge v6.278.0 back to develop [`#8955`](https://github.com/opengovsg/FormSG/pull/8955)
- chore: bump version to v6.279.0 [`ef06d30`](https://github.com/opengovsg/FormSG/commit/ef06d309f7b58d8d1257ba9b6033fd9fb4921ee5)

#### [v6.278.1](https://github.com/opengovsg/FormSG/compare/v6.278.0...v6.278.1)

> 9 December 2025

- build: release v6.278.0 [`#8953`](https://github.com/opengovsg/FormSG/pull/8953)
- chore: bump version to v6.278.1 [`d54d83d`](https://github.com/opengovsg/FormSG/commit/d54d83d5bb3617a280c1958406a4413f0325b757)
- fix: changes from hotfix/singpass-mrf-feature-flag-default [`811bb3d`](https://github.com/opengovsg/FormSG/commit/811bb3d038866b3312418a86a4b11d39ebeaaca8)

#### [v6.278.0](https://github.com/opengovsg/FormSG/compare/v6.277.0...v6.278.0)

> 8 December 2025

- build: merge v6.277.0 back to develop [`#8952`](https://github.com/opengovsg/FormSG/pull/8952)
- build: release v6.277.0 [`#8943`](https://github.com/opengovsg/FormSG/pull/8943)
- chore: bump version to v6.277.0 [`d541d66`](https://github.com/opengovsg/FormSG/commit/d541d66227a7beab9f01c9ba773effbf5fcb38fc)
- chore: bump version to v6.278.0 [`c86cd5a`](https://github.com/opengovsg/FormSG/commit/c86cd5a1381beff70e28cd92fb6062fee3cb0f21)

#### [v6.277.0](https://github.com/opengovsg/FormSG/compare/v6.276.0...v6.277.0)

> 8 December 2025

- chore: remove growthbook from payment functions [`#8947`](https://github.com/opengovsg/FormSG/pull/8947)
- feat: partially clean up deprecated email mode submission functions and route [`#8946`](https://github.com/opengovsg/FormSG/pull/8946)
- fix(deps): bump jws from 3.2.2 to 3.2.3 [`#8944`](https://github.com/opengovsg/FormSG/pull/8944)
- build(deps): bump next from 15.5.3 to 15.5.7 in /react-email-preview [`#8942`](https://github.com/opengovsg/FormSG/pull/8942)
- fix(deps): bump next from 15.5.2 to 15.5.7 [`#8941`](https://github.com/opengovsg/FormSG/pull/8941)
- build: merge v6.276.0 back to develop [`#8939`](https://github.com/opengovsg/FormSG/pull/8939)
- build: release v6.276.0 [`#8938`](https://github.com/opengovsg/FormSG/pull/8938)
- chore: bump version to v6.277.0 [`809d28c`](https://github.com/opengovsg/FormSG/commit/809d28c871db41f696884f02f248a63d29e0a172)

#### [v6.276.0](https://github.com/opengovsg/FormSG/compare/v6.275.0...v6.276.0)

> 3 December 2025

- fix: replace id with _id for text and vision mfb prompts [`#8530`](https://github.com/opengovsg/FormSG/pull/8530)
- fix(deps): bump libphonenumber-js from 1.12.29 to 1.12.31 in /shared [`#8935`](https://github.com/opengovsg/FormSG/pull/8935)
- build(deps): bump validator from 13.15.20 to 13.15.22 in /frontend [`#8936`](https://github.com/opengovsg/FormSG/pull/8936)
- fix(deps): bump validator from 13.15.20 to 13.15.23 [`#8937`](https://github.com/opengovsg/FormSG/pull/8937)
- build(deps): bump mdast-util-to-hast from 13.1.0 to 13.2.1 in /frontend [`#8934`](https://github.com/opengovsg/FormSG/pull/8934)
- feat: reserve cpu for formsg app [`#8933`](https://github.com/opengovsg/FormSG/pull/8933)
- build: merge v6.275.0 back to develop [`#8927`](https://github.com/opengovsg/FormSG/pull/8927)
- build: release v6.275.0 [`#8926`](https://github.com/opengovsg/FormSG/pull/8926)
- chore: bump version to v6.276.0 [`676e2d2`](https://github.com/opengovsg/FormSG/commit/676e2d2553894cb6f49a59b450692c1f69677a9f)

#### [v6.275.0](https://github.com/opengovsg/FormSG/compare/v6.274.0...v6.275.0)

> 27 November 2025

- chore: remove clamav [`#8914`](https://github.com/opengovsg/FormSG/pull/8914)
- build: merge v6.274.0 back to develop [`#8924`](https://github.com/opengovsg/FormSG/pull/8924)
- build: release v6.274.0 [`#8923`](https://github.com/opengovsg/FormSG/pull/8923)
- chore: bump version to v6.275.0 [`6fb3fb2`](https://github.com/opengovsg/FormSG/commit/6fb3fb26605e231f51a8e67c4bf21636cc353676)

#### [v6.274.0](https://github.com/opengovsg/FormSG/compare/v6.273.0...v6.274.0)

> 27 November 2025

- fix: hidden signature field blocks submission [`#8919`](https://github.com/opengovsg/FormSG/pull/8919)
- fix(deps): bump node-forge from 1.3.1 to 1.3.2 [`#8922`](https://github.com/opengovsg/FormSG/pull/8922)
- feat(robots): add noindex on page router to avoid reliance on thirdparty [`#8921`](https://github.com/opengovsg/FormSG/pull/8921)
- build: merge v6.273.0 back to develop [`#8920`](https://github.com/opengovsg/FormSG/pull/8920)
- build: release v6.273.0 [`#8917`](https://github.com/opengovsg/FormSG/pull/8917)
- chore: bump version to v6.274.0 [`550976c`](https://github.com/opengovsg/FormSG/commit/550976cc77085d78ec3baad78e12739db30f1e03)

#### [v6.273.0](https://github.com/opengovsg/FormSG/compare/v6.272.0...v6.273.0)

> 25 November 2025

- fix: myinfo children missing prefix [`#8916`](https://github.com/opengovsg/FormSG/pull/8916)
- chore: modify respondent copy helper text v1 [`#8915`](https://github.com/opengovsg/FormSG/pull/8915)
- fix(deps): bump libphonenumber-js from 1.12.26 to 1.12.29 in /shared [`#8913`](https://github.com/opengovsg/FormSG/pull/8913)
- chore(deps-dev): bump @types/lodash from 4.17.20 to 4.17.21 in /shared [`#8912`](https://github.com/opengovsg/FormSG/pull/8912)
- fix(deps): bump validator from 13.15.20 to 13.15.23 in /shared [`#8877`](https://github.com/opengovsg/FormSG/pull/8877)
- build(deps): bump glob in /react-email-preview [`#8906`](https://github.com/opengovsg/FormSG/pull/8906)
- build: merge release-al2  v6.272.0 back to develop [`#8911`](https://github.com/opengovsg/FormSG/pull/8911)
- build: release v6.272.0 [`#8909`](https://github.com/opengovsg/FormSG/pull/8909)
- chore: bump version to v6.273.0 [`3e70091`](https://github.com/opengovsg/FormSG/commit/3e70091e51a9a9d079e4f1c37c3f3dce2527e355)

#### [v6.272.0](https://github.com/opengovsg/FormSG/compare/v6.271.0...v6.272.0)

> 20 November 2025

- feat: respondent copy v3 (phase2) [`#8869`](https://github.com/opengovsg/FormSG/pull/8869)
- build: merge release-al2 v6.271.0 back to develop [`#8908`](https://github.com/opengovsg/FormSG/pull/8908)
- build: release v6.271.0 [`#8905`](https://github.com/opengovsg/FormSG/pull/8905)
- chore: bump version to v6.272.0 [`cb0291c`](https://github.com/opengovsg/FormSG/commit/cb0291c53c28c8f7833f5be049f2a53cb52ffd24)

#### [v6.271.0](https://github.com/opengovsg/FormSG/compare/v6.270.0...v6.271.0)

> 17 November 2025

- feat: respondent copy v3 (phase 1) [`#8854`](https://github.com/opengovsg/FormSG/pull/8854)
- fix: remove noisy chromatic diffs due to dynamic dates and form link [`#8903`](https://github.com/opengovsg/FormSG/pull/8903)
- build: release al2 6.270.0 back to develop [`#8904`](https://github.com/opengovsg/FormSG/pull/8904)
- build: release v6.270.0 [`#8902`](https://github.com/opengovsg/FormSG/pull/8902)
- chore: bump version to v6.271.0 [`43fb858`](https://github.com/opengovsg/FormSG/commit/43fb858a0c8537cddaf2fa362f89899a22785021)

#### [v6.270.0](https://github.com/opengovsg/FormSG/compare/v6.269.0...v6.270.0)

> 14 November 2025

- feat: remove un-neeeded dd tracing and browser installation in the setup [`#8901`](https://github.com/opengovsg/FormSG/pull/8901)
- feat: remove signature beta label [`#8898`](https://github.com/opengovsg/FormSG/pull/8898)
- feat: enable save draft instrumentation basic again [`#8899`](https://github.com/opengovsg/FormSG/pull/8899)
- fix(copy): fixed copy for toast message on form open [`#8900`](https://github.com/opengovsg/FormSG/pull/8900)
- build: merge v6.269.0 back to develop [`#8897`](https://github.com/opengovsg/FormSG/pull/8897)
- build: release v6.269.0 [`#8896`](https://github.com/opengovsg/FormSG/pull/8896)
- chore: bump version to v6.270.0 [`f2df60b`](https://github.com/opengovsg/FormSG/commit/f2df60b99a67cc54c8abaeb8c824a339a85934aa)

#### [v6.269.0](https://github.com/opengovsg/FormSG/compare/v6.268.1...v6.269.0)

> 13 November 2025

- build: merge v6.268.1 back to develop  [`#8895`](https://github.com/opengovsg/FormSG/pull/8895)
- build: release v6.268.1 [`#8891`](https://github.com/opengovsg/FormSG/pull/8891)
- fix(copy): update Webhooks text to have more clarity entire payload is sent [`#8880`](https://github.com/opengovsg/FormSG/pull/8880)
- feat: enable save draft instrumentation basic [`#8893`](https://github.com/opengovsg/FormSG/pull/8893)
- docs(readme): remove button for beanstalk [`#8878`](https://github.com/opengovsg/FormSG/pull/8878)
- build: merge v6.628.0 back to develop [`#8876`](https://github.com/opengovsg/FormSG/pull/8876)
- fix(deps): bump libphonenumber-js from 1.12.25 to 1.12.26 in /shared [`#8871`](https://github.com/opengovsg/FormSG/pull/8871)
- chore: bump version to v6.269.0 [`1b1ca1b`](https://github.com/opengovsg/FormSG/commit/1b1ca1b4ef3d4aa2df857bbc01564ac796c5b8e2)

#### [v6.268.1](https://github.com/opengovsg/FormSG/compare/v6.268.0...v6.268.1)

> 13 November 2025

- build: release v6.268.0 [`#8875`](https://github.com/opengovsg/FormSG/pull/8875)
- fix: changes from feat/add-hotfix-script [`d845902`](https://github.com/opengovsg/FormSG/commit/d845902902e162314761c0c0c266360a93616c35)
- chore: bump version to v6.268.1 [`6817482`](https://github.com/opengovsg/FormSG/commit/6817482b353f63137759f33d399db5fd061efb3d)

#### [v6.268.0](https://github.com/opengovsg/FormSG/compare/v6.267.0...v6.268.0)

> 10 November 2025

- feat: reduce vpcu to 1vcpu [`#8870`](https://github.com/opengovsg/FormSG/pull/8870)
- build: merge v6.267.0 back to develop [`#8874`](https://github.com/opengovsg/FormSG/pull/8874)
- build: release v6.267.0 [`#8873`](https://github.com/opengovsg/FormSG/pull/8873)
- chore: bump version to v6.268.0 [`ebe2103`](https://github.com/opengovsg/FormSG/commit/ebe21034cddf6cd097b7de06a51b0e9ace39b0a8)

#### [v6.267.0](https://github.com/opengovsg/FormSG/compare/v6.266.1...v6.267.0)

> 10 November 2025

- feat: add SaveDraftButton to FormHeader [`#8856`](https://github.com/opengovsg/FormSG/pull/8856)
- fix(copy): update MyInfo fields banner text [`#8868`](https://github.com/opengovsg/FormSG/pull/8868)
- build: merge v6.266.1 to develop [`#8863`](https://github.com/opengovsg/FormSG/pull/8863)
- build: release v6.266.1 [`#8866`](https://github.com/opengovsg/FormSG/pull/8866)
- chore: bump version to v6.267.0 [`1b04532`](https://github.com/opengovsg/FormSG/commit/1b04532843842a6241568399889e686812fd5045)

#### [v6.266.1](https://github.com/opengovsg/FormSG/compare/v6.266.0...v6.266.1)

> 5 November 2025

- fix: singpass myinfo box texts [`#8865`](https://github.com/opengovsg/FormSG/pull/8865)
- build: release v6.266.0 [`#8862`](https://github.com/opengovsg/FormSG/pull/8862)
- chore: bump version to 6.266.1 [`23f808d`](https://github.com/opengovsg/FormSG/commit/23f808d81289a1a4a60ab8db7948b887a60cfec2)

#### [v6.266.0](https://github.com/opengovsg/FormSG/compare/v6.265.0...v6.266.0)

> 4 November 2025

- feat: singpass with mrf first step [`#8729`](https://github.com/opengovsg/FormSG/pull/8729)
- build: merge v6.265.0 back to develop [`#8861`](https://github.com/opengovsg/FormSG/pull/8861)
- build: release v6.265.0 [`#8859`](https://github.com/opengovsg/FormSG/pull/8859)
- build(deps): bump tar-fs from 2.1.3 to 2.1.4 in /frontend [`#8860`](https://github.com/opengovsg/FormSG/pull/8860)
- chore: bump version to v6.266.0 [`c163fd9`](https://github.com/opengovsg/FormSG/commit/c163fd9cb060527e6976f33fc3746f82b708a395)

#### [v6.265.0](https://github.com/opengovsg/FormSG/compare/v6.264.0...v6.265.0)

> 4 November 2025

- fix(deps): bump playwright and @playwright/test [`#8827`](https://github.com/opengovsg/FormSG/pull/8827)
- build(deps): bump tar-fs from 3.1.0 to 3.1.1 in /serverless/pdf-gen-sparticuz [`#8758`](https://github.com/opengovsg/FormSG/pull/8758)
- fix(deps): bump validator from 13.15.15 to 13.15.20 in /shared [`#8840`](https://github.com/opengovsg/FormSG/pull/8840)
- fix(deps): bump validator from 13.12.0 to 13.15.20 [`#8844`](https://github.com/opengovsg/FormSG/pull/8844)
- build(deps): bump validator from 13.7.0 to 13.15.20 in /frontend [`#8845`](https://github.com/opengovsg/FormSG/pull/8845)
- feat: pinning pdf to generate from lambda [`#8858`](https://github.com/opengovsg/FormSG/pull/8858)
- build: merge release v6.264.0 to develop [`#8855`](https://github.com/opengovsg/FormSG/pull/8855)
- build: release v6.264.0 [`#8853`](https://github.com/opengovsg/FormSG/pull/8853)
- chore: bump version to v6.265.0 [`b72e2ff`](https://github.com/opengovsg/FormSG/commit/b72e2ff92737a2663846972e41e2ccd6ae2ff063)

#### [v6.264.0](https://github.com/opengovsg/FormSG/compare/v6.263.0...v6.264.0)

> 3 November 2025

- feat(i18n): extract text from various modals [`#8843`](https://github.com/opengovsg/FormSG/pull/8843)
- build: merge release v6.263. to develop [`#8848`](https://github.com/opengovsg/FormSG/pull/8848)
- build: release v6.263.0 [`#8847`](https://github.com/opengovsg/FormSG/pull/8847)
- chore: bump version to v6.264.0 [`6dbbae0`](https://github.com/opengovsg/FormSG/commit/6dbbae04ad0d0d574bd9188ab11d26ebc3369d67)

#### [v6.263.0](https://github.com/opengovsg/FormSG/compare/v6.262.0...v6.263.0)

> 28 October 2025

- fix: radio others bug v2 [`#8842`](https://github.com/opengovsg/FormSG/pull/8842)
- feat: remove betaFlag from signature field in basic field list drawer [`#8846`](https://github.com/opengovsg/FormSG/pull/8846)
- fix(deps): bump libphonenumber-js from 1.12.23 to 1.12.25 in /shared [`#8841`](https://github.com/opengovsg/FormSG/pull/8841)
- feat: setup stg-alt2 and clean up old pre-iac scripts  [`#8837`](https://github.com/opengovsg/FormSG/pull/8837)
- feat: setup stg on iac [`#8836`](https://github.com/opengovsg/FormSG/pull/8836)
- feat: update pdf gen deployment to new acc bucket [`#8835`](https://github.com/opengovsg/FormSG/pull/8835)
- build(deps-dev): bump vite from 5.4.20 to 5.4.21 in /frontend [`#8831`](https://github.com/opengovsg/FormSG/pull/8831)
- build: merge release v6.262.0 to develop [`#8833`](https://github.com/opengovsg/FormSG/pull/8833)
- build: release v6.262.0 [`#8832`](https://github.com/opengovsg/FormSG/pull/8832)
- chore: bump version to v6.263.0 [`51d1069`](https://github.com/opengovsg/FormSG/commit/51d1069406c2e810280f1568673842fb6cad00dc)

#### [v6.262.0](https://github.com/opengovsg/FormSG/compare/v6.261.0...v6.262.0)

> 21 October 2025

- feat: submission email redact [`#8825`](https://github.com/opengovsg/FormSG/pull/8825)
- build: merge release v6.261.0 to develop [`#8830`](https://github.com/opengovsg/FormSG/pull/8830)
- build: release v6.261.0 [`#8829`](https://github.com/opengovsg/FormSG/pull/8829)
- chore: bump version to v6.262.0 [`c01cbf6`](https://github.com/opengovsg/FormSG/commit/c01cbf696a86815e2c9a8f2c63775c41933e69e5)

#### [v6.261.0](https://github.com/opengovsg/FormSG/compare/v6.260.0...v6.261.0)

> 21 October 2025

- feat: update save draft toast and admin toggle copy [`#8828`](https://github.com/opengovsg/FormSG/pull/8828)
- build: merge release v6.260.0 to develop  [`#8824`](https://github.com/opengovsg/FormSG/pull/8824)
- build: release v6.260.0 [`#8823`](https://github.com/opengovsg/FormSG/pull/8823)
- chore: bump version to v6.261.0 [`faa03ef`](https://github.com/opengovsg/FormSG/commit/faa03ef0a3b90e74daec06be0343e0f22c322ca4)

#### [v6.260.0](https://github.com/opengovsg/FormSG/compare/v6.259.0...v6.260.0)

> 17 October 2025

- feat: email redact [`#8821`](https://github.com/opengovsg/FormSG/pull/8821)
- build: merge release v6.259.0 to develop [`#8820`](https://github.com/opengovsg/FormSG/pull/8820)
- build: release v6.259.0 [`#8819`](https://github.com/opengovsg/FormSG/pull/8819)
- chore: bump version to v6.260.0 [`96c5ad4`](https://github.com/opengovsg/FormSG/commit/96c5ad4a28a5189ad509453f40c69106e7e8d109)

#### [v6.259.0](https://github.com/opengovsg/FormSG/compare/v6.258.0...v6.259.0)

> 16 October 2025

- fix: myinfo child not reflecting correct vaccination status  [`#8818`](https://github.com/opengovsg/FormSG/pull/8818)
- build: merge release v6.258.0 to develop [`#8817`](https://github.com/opengovsg/FormSG/pull/8817)
- build: release v6.258.0 [`#8816`](https://github.com/opengovsg/FormSG/pull/8816)
- chore: bump version to v6.259.0 [`1ee5a2f`](https://github.com/opengovsg/FormSG/commit/1ee5a2f5ebd3542b2ce34855547cc868f08b4154)

#### [v6.258.0](https://github.com/opengovsg/FormSG/compare/v6.257.0...v6.258.0)

> 15 October 2025

- feat: override workflow duplication with admin email if viewer [`#8814`](https://github.com/opengovsg/FormSG/pull/8814)
- build: merge release v6.257.0 to develop  [`#8813`](https://github.com/opengovsg/FormSG/pull/8813)
- build: release v6.257.0 [`#8812`](https://github.com/opengovsg/FormSG/pull/8812)
- chore: bump version to v6.258.0 [`cc2f692`](https://github.com/opengovsg/FormSG/commit/cc2f692e892eece2c4eeda77db6b115934bc503b)

#### [v6.257.0](https://github.com/opengovsg/FormSG/compare/v6.256.0...v6.257.0)

> 14 October 2025

- feat: duplicate form workflow and override emails [`#8799`](https://github.com/opengovsg/FormSG/pull/8799)
- build: merge release v6.256.0 to develop [`#8808`](https://github.com/opengovsg/FormSG/pull/8808)
- build: release v6.256.0 [`#8807`](https://github.com/opengovsg/FormSG/pull/8807)
- chore: bump version to v6.257.0 [`cd46488`](https://github.com/opengovsg/FormSG/commit/cd464881d3c4b057eec9ce422fa73b9d4386692e)

#### [v6.256.0](https://github.com/opengovsg/FormSG/compare/v6.255.0...v6.256.0)

> 9 October 2025

- fix: revert signatures v1.4 [`#8805`](https://github.com/opengovsg/FormSG/pull/8805)
- fix: add missing response id and time submitted in local generated pdf [`#8798`](https://github.com/opengovsg/FormSG/pull/8798)
- build: merge release v6.255.0 to develop [`#8797`](https://github.com/opengovsg/FormSG/pull/8797)
- fix(deps): bump tar-fs from 3.0.10 to 3.1.1 [`#8757`](https://github.com/opengovsg/FormSG/pull/8757)
- fix(deps): bump moment-timezone from 0.5.41 to 0.6.0 [`#8708`](https://github.com/opengovsg/FormSG/pull/8708)
- fix(deps): bump libphonenumber-js from 1.12.18 to 1.12.23 in /shared [`#8763`](https://github.com/opengovsg/FormSG/pull/8763)
- build: release v6.255.0 [`#8796`](https://github.com/opengovsg/FormSG/pull/8796)
- chore: bump version to v6.256.0 [`2ea61e8`](https://github.com/opengovsg/FormSG/commit/2ea61e84e36d5fead7ef8b443ef4a08d58ca9b03)

#### [v6.255.0](https://github.com/opengovsg/FormSG/compare/v6.254.0...v6.255.0)

> 7 October 2025

- feat: signatures v1.4 (webhooks) [`#8782`](https://github.com/opengovsg/FormSG/pull/8782)
- fix: hide empty tooltip for main save draft button [`#8794`](https://github.com/opengovsg/FormSG/pull/8794)
- build: merge release v6.254.0 to develop [`#8792`](https://github.com/opengovsg/FormSG/pull/8792)
- fix: ignore url line in printable response [`#8793`](https://github.com/opengovsg/FormSG/pull/8793)
- build: release v6.254.0 [`#8791`](https://github.com/opengovsg/FormSG/pull/8791)
- chore: bump version to v6.255.0 [`01c6450`](https://github.com/opengovsg/FormSG/commit/01c64505bc9937bf606b10ca1150b0e279d0c79e)

#### [v6.254.0](https://github.com/opengovsg/FormSG/compare/v6.253.0...v6.254.0)

> 6 October 2025

- feat: create local pdf print version of results page [`#8700`](https://github.com/opengovsg/FormSG/pull/8700)
- build: merge release v6.253.0 to develop [`#8788`](https://github.com/opengovsg/FormSG/pull/8788)
- build: release v6.253.0 [`#8787`](https://github.com/opengovsg/FormSG/pull/8787)
- chore: bump version to v6.254.0 [`c66e690`](https://github.com/opengovsg/FormSG/commit/c66e69075eb62bf1c2227f8610c8c9c5f428a834)

#### [v6.253.0](https://github.com/opengovsg/FormSG/compare/v6.252.0...v6.253.0)

> 2 October 2025

- feat: save draft v1.3 [`#8770`](https://github.com/opengovsg/FormSG/pull/8770)
- build: merge release v6.252.0 to develop [`#8786`](https://github.com/opengovsg/FormSG/pull/8786)
- build: release v6.252.0 [`#8785`](https://github.com/opengovsg/FormSG/pull/8785)
- chore: bump version to v6.253.0 [`13741b7`](https://github.com/opengovsg/FormSG/commit/13741b7c546e36fe0b181ed1fcdf5aaf6f3a074d)

#### [v6.252.0](https://github.com/opengovsg/FormSG/compare/v6.251.0...v6.252.0)

> 2 October 2025

- feat: SettingsPage improvements [`#8784`](https://github.com/opengovsg/FormSG/pull/8784)
- feat: useToast improvements [`#8783`](https://github.com/opengovsg/FormSG/pull/8783)
- feat: FloatingToolbar improvements [`#8776`](https://github.com/opengovsg/FormSG/pull/8776)
- feat: PhoneNumberInput improvements [`#8772`](https://github.com/opengovsg/FormSG/pull/8772)
- feat: controlled rating component [`#8769`](https://github.com/opengovsg/FormSG/pull/8769)
- build: merge release v6.251.0 to develop [`#8780`](https://github.com/opengovsg/FormSG/pull/8780)
- build: release v6.251.0 [`#8779`](https://github.com/opengovsg/FormSG/pull/8779)
- chore: bump version to v6.252.0 [`c7f6d12`](https://github.com/opengovsg/FormSG/commit/c7f6d127cd0b5ec9ae2115a1474fcd815d698923)

#### [v6.251.0](https://github.com/opengovsg/FormSG/compare/v6.250.0...v6.251.0)

> 1 October 2025

- chore: use bitnamilegacy/mongodb image [`#8777`](https://github.com/opengovsg/FormSG/pull/8777)
- chore: bump frontend formsg-sdk axios [`#8778`](https://github.com/opengovsg/FormSG/pull/8778)
- chore: update formsg-sdk package to 0.15.0 [`#8775`](https://github.com/opengovsg/FormSG/pull/8775)
- build: merge release v6.250.0 to develop [`#8768`](https://github.com/opengovsg/FormSG/pull/8768)
- build: release v6.250.0 [`#8767`](https://github.com/opengovsg/FormSG/pull/8767)
- chore: bump version to v6.251.0 [`94604cf`](https://github.com/opengovsg/FormSG/commit/94604cf7646b36a57b796d070c07878f1e6b67af)

#### [v6.250.0](https://github.com/opengovsg/FormSG/compare/v6.249.0...v6.250.0)

> 29 September 2025

- build: merge release v6.249.0 to develop [`#8766`](https://github.com/opengovsg/FormSG/pull/8766)
- fix: remove optionsToRecipientsMap when duplicating form [`#8764`](https://github.com/opengovsg/FormSG/pull/8764)
- build: release v6.249.0 [`#8761`](https://github.com/opengovsg/FormSG/pull/8761)
- chore: bump version to v6.250.0 [`dfaa415`](https://github.com/opengovsg/FormSG/commit/dfaa4151ddd49c585fdfb10c710024b5c2368f17)

#### [v6.249.0](https://github.com/opengovsg/FormSG/compare/v6.248.0...v6.249.0)

> 25 September 2025

- fix: myinfo mobile rerender [`#8760`](https://github.com/opengovsg/FormSG/pull/8760)
- chore: revert save draft v1.2 (#8744) [`#8759`](https://github.com/opengovsg/FormSG/pull/8759)
- build: merge release v6.248.0 to develop [`#8755`](https://github.com/opengovsg/FormSG/pull/8755)
- build: release v6.248.0 [`#8753`](https://github.com/opengovsg/FormSG/pull/8753)
- chore: bump version to v6.249.0 [`aa346b8`](https://github.com/opengovsg/FormSG/commit/aa346b8a9a2632703fcbaddcfb185763e7c14389)

#### [v6.248.0](https://github.com/opengovsg/FormSG/compare/v6.247.0...v6.248.0)

> 24 September 2025

- build: merge release v6.247.0 to develop [`#8754`](https://github.com/opengovsg/FormSG/pull/8754)
- feat: save draft v1.2 [`#8744`](https://github.com/opengovsg/FormSG/pull/8744)
- build: merge release v6.247.0 to develop [`#8749`](https://github.com/opengovsg/FormSG/pull/8749)
- build: release v6.247.0 [`#8748`](https://github.com/opengovsg/FormSG/pull/8748)
- chore: bump version to v6.248.0 [`5e2a2a2`](https://github.com/opengovsg/FormSG/commit/5e2a2a2c1b8b42b0260258257aa3b3e0c88352b8)

#### [v6.247.0](https://github.com/opengovsg/FormSG/compare/v6.246.0...v6.247.0)

> 23 September 2025

- chore: remove email mode form filter option [`#8747`](https://github.com/opengovsg/FormSG/pull/8747)
- fix: announcement and contact modals [`#8745`](https://github.com/opengovsg/FormSG/pull/8745)
- fix(deps): bump libphonenumber-js from 1.12.15 to 1.12.18 in /shared [`#8740`](https://github.com/opengovsg/FormSG/pull/8740)
- build(deps): bump next from 15.3.4 to 15.5.3 in /react-email-preview [`#8746`](https://github.com/opengovsg/FormSG/pull/8746)
- feat(i18n): extract text from payment settings section [`#8711`](https://github.com/opengovsg/FormSG/pull/8711)
- build: merge release v6.246.0 to develop [`#8743`](https://github.com/opengovsg/FormSG/pull/8743)
- build: release v6.246.0 [`#8742`](https://github.com/opengovsg/FormSG/pull/8742)
- chore: bump version to v6.247.0 [`e4afee9`](https://github.com/opengovsg/FormSG/commit/e4afee9ed0eb2bd4ccf02cc0308825be582e8deb)

#### [v6.246.0](https://github.com/opengovsg/FormSG/compare/v6.245.0...v6.246.0)

> 22 September 2025

- feat: signatures v1.3 again [`#8741`](https://github.com/opengovsg/FormSG/pull/8741)
- build: merge release v6.245.0 to develop  [`#8737`](https://github.com/opengovsg/FormSG/pull/8737)
- build: release v6.245.0 [`#8736`](https://github.com/opengovsg/FormSG/pull/8736)
- chore: bump version to v6.246.0 [`6f01599`](https://github.com/opengovsg/FormSG/commit/6f0159936a9a1c3fa6cd05bac64173790e11593d)

#### [v6.245.0](https://github.com/opengovsg/FormSG/compare/v6.244.0...v6.245.0)

> 19 September 2025

- chore: pull 244 changelogs [`#8735`](https://github.com/opengovsg/FormSG/pull/8735)
- chore: add logs to debug savedraft [`#8733`](https://github.com/opengovsg/FormSG/pull/8733)
- feat: revert to 240 [`#8732`](https://github.com/opengovsg/FormSG/pull/8732)
- build: merge release v6.244.0 to develop  [`#8731`](https://github.com/opengovsg/FormSG/pull/8731)
- build: release v6.244.0 [`#8727`](https://github.com/opengovsg/FormSG/pull/8727)
- fix: update signature defaultValue to standardized format [`#8726`](https://github.com/opengovsg/FormSG/pull/8726)
- chore: bump version to v6.245.0 [`6ea4f9c`](https://github.com/opengovsg/FormSG/commit/6ea4f9cb2a53a2516cdc8da4f3731a04a12ee9b6)
- chore: bump version to v6.244.0 [`dec7340`](https://github.com/opengovsg/FormSG/commit/dec73401d2178bdbfdc09f8c8b4479cdcf6c4658)

#### [v6.244.0](https://github.com/opengovsg/FormSG/compare/v6.243.0...v6.244.0)

> 18 September 2025

- fix: signatures v1.3 bugs [`#8724`](https://github.com/opengovsg/FormSG/pull/8724)
- fix: radio fields MRF bug [`#8699`](https://github.com/opengovsg/FormSG/pull/8699)
- build: merge release v6.243.0 to develop [`#8722`](https://github.com/opengovsg/FormSG/pull/8722)
- build: release v6.243.0 [`#8720`](https://github.com/opengovsg/FormSG/pull/8720)
- chore: bump version to v6.244.0 [`2eb1b6a`](https://github.com/opengovsg/FormSG/commit/2eb1b6a6fb16982a293f6cafa460e03c98c6df3b)

#### [v6.243.0](https://github.com/opengovsg/FormSG/compare/v6.242.0...v6.243.0)

> 17 September 2025

- fix: indexdb infinite renders causing poor performance [`#8716`](https://github.com/opengovsg/FormSG/pull/8716)
- fix: save draft interaction test to never flake again [`#8707`](https://github.com/opengovsg/FormSG/pull/8707)
- feat: unrevert save draft [`#8717`](https://github.com/opengovsg/FormSG/pull/8717)
- build: merge release v6.242.0 to develop [`#8719`](https://github.com/opengovsg/FormSG/pull/8719)
- build: release v6.242.0 [`#8718`](https://github.com/opengovsg/FormSG/pull/8718)
- Revert "Revert "feat: save draft v1.0 (#8091)"" [`fc54a77`](https://github.com/opengovsg/FormSG/commit/fc54a7731a738fe7af79d457df2fd46917c34368)
- Revert "Revert "fix: home number fields are added to the draft despite not being modified  (#8704)"" [`5ad421f`](https://github.com/opengovsg/FormSG/commit/5ad421f3f32a4eb3fec935054bc46108afbbbc80)
- chore: bump version to v6.243.0 [`8a2343a`](https://github.com/opengovsg/FormSG/commit/8a2343a97473cac9d5bc9b9944b119d575c4bf62)

#### [v6.242.0](https://github.com/opengovsg/FormSG/compare/v6.241.0...v6.242.0)

> 17 September 2025

- feat: signatures v1.3 [`#8694`](https://github.com/opengovsg/FormSG/pull/8694)
- chore: temporarily revert save draft [`#8712`](https://github.com/opengovsg/FormSG/pull/8712)
- build: merge release v6.241.0 to develop [`#8713`](https://github.com/opengovsg/FormSG/pull/8713)
- build: release v6.241.0 [`#8705`](https://github.com/opengovsg/FormSG/pull/8705)
- build(deps): bump next from 15.3.4 to 15.5.2 in /react-email-preview [`#8660`](https://github.com/opengovsg/FormSG/pull/8660)
- fix(deps): bump next from 15.3.4 to 15.5.2 [`#8661`](https://github.com/opengovsg/FormSG/pull/8661)
- build(deps-dev): bump vite from 5.4.19 to 5.4.20 in /frontend [`#8686`](https://github.com/opengovsg/FormSG/pull/8686)
- Revert "feat: save draft v1.0 (#8091)" [`ef00908`](https://github.com/opengovsg/FormSG/commit/ef00908c4fa711b8022f06a59595d13ec24d2963)
- Revert "fix: home number fields are added to the draft despite not being modified  (#8704)" [`8ceffce`](https://github.com/opengovsg/FormSG/commit/8ceffce1e0485fa4623cb941dd1042f73bedd5f6)
- chore: bump version to v6.242.0 [`49cfc58`](https://github.com/opengovsg/FormSG/commit/49cfc582734a9110861ec37aa14932753639e334)

#### [v6.241.0](https://github.com/opengovsg/FormSG/compare/v6.240.0...v6.241.0)

> 16 September 2025

- fix: home number fields are added to the draft despite not being modified  [`#8704`](https://github.com/opengovsg/FormSG/pull/8704)
- feat: save draft v1.0 [`#8091`](https://github.com/opengovsg/FormSG/pull/8091)
- build: merge release v6.240.0 to develop [`#8695`](https://github.com/opengovsg/FormSG/pull/8695)
- build: release v6.240.0 [`#8693`](https://github.com/opengovsg/FormSG/pull/8693)
- chore: bump version to v6.241.0 [`13345f3`](https://github.com/opengovsg/FormSG/commit/13345f3eabe3c954d90b8ec10ca4e15c6b709b68)

#### [v6.240.0](https://github.com/opengovsg/FormSG/compare/v6.239.0...v6.240.0)

> 11 September 2025

- feat: add single and multi-respondent illustrations [`#8681`](https://github.com/opengovsg/FormSG/pull/8681)
- fix: Settings Singpass page disabled changes [`#8649`](https://github.com/opengovsg/FormSG/pull/8649)
- fix: high contrast UI fixes part 2 [`#8682`](https://github.com/opengovsg/FormSG/pull/8682)
- build: merge release v6.239.0 to develop [`#8691`](https://github.com/opengovsg/FormSG/pull/8691)
- build: release v6.239.0 [`#8690`](https://github.com/opengovsg/FormSG/pull/8690)
- chore: bump version to v6.240.0 [`3038ff2`](https://github.com/opengovsg/FormSG/commit/3038ff2b3b6a2b11e91bb7ce61ef3c19be12f592)

#### [v6.239.0](https://github.com/opengovsg/FormSG/compare/v6.238.0...v6.239.0)

> 10 September 2025

- fix: add env variable for prod samconfig [`#8689`](https://github.com/opengovsg/FormSG/pull/8689)
- build: merge release v6.238.0 to develop [`#8688`](https://github.com/opengovsg/FormSG/pull/8688)
- build: release v6.238.0 [`#8687`](https://github.com/opengovsg/FormSG/pull/8687)
- chore: bump version to v6.239.0 [`64a8e10`](https://github.com/opengovsg/FormSG/commit/64a8e101b40f981fbaba2d7be55a7ac613b91195)

#### [v6.238.0](https://github.com/opengovsg/FormSG/compare/v6.237.0...v6.238.0)

> 10 September 2025

- feat: move pdf gen to lambda  [`#8605`](https://github.com/opengovsg/FormSG/pull/8605)
- build: merge release v6.237.0 to develop [`#8684`](https://github.com/opengovsg/FormSG/pull/8684)
- fix(deps): bump helmet from 7.1.0 to 8.1.0 [`#8284`](https://github.com/opengovsg/FormSG/pull/8284)
- build: release v6.237.0 [`#8683`](https://github.com/opengovsg/FormSG/pull/8683)
- chore: bump version to v6.238.0 [`a546482`](https://github.com/opengovsg/FormSG/commit/a5464821ce69fad7095b65156f255a49b2ede183)

#### [v6.237.0](https://github.com/opengovsg/FormSG/compare/v6.236.0...v6.237.0)

> 9 September 2025

- fix: use esrvcid myinfo retrieval [`#8680`](https://github.com/opengovsg/FormSG/pull/8680)
- build: merge release v6.236.0 to develop [`#8678`](https://github.com/opengovsg/FormSG/pull/8678)
- build: release v6.236.0 [`#8677`](https://github.com/opengovsg/FormSG/pull/8677)
- chore: bump version to v6.237.0 [`309d616`](https://github.com/opengovsg/FormSG/commit/309d616c5e45fd7253c401452371a62edb68f15b)

#### [v6.236.0](https://github.com/opengovsg/FormSG/compare/v6.235.0...v6.236.0)

> 5 September 2025

- feat(singpass): hiding unselected collapsed options [`#8659`](https://github.com/opengovsg/FormSG/pull/8659)
- build: merge release v6.235.0 to develop [`#8676`](https://github.com/opengovsg/FormSG/pull/8676)
- build: release v6.235.0 [`#8675`](https://github.com/opengovsg/FormSG/pull/8675)
- chore: bump version to v6.236.0 [`e58b465`](https://github.com/opengovsg/FormSG/commit/e58b46535955fea9cfc866e5e7bd605875986ef4)

#### [v6.235.0](https://github.com/opengovsg/FormSG/compare/v6.234.0...v6.235.0)

> 4 September 2025

- fix(ui): disabled others field [`#8670`](https://github.com/opengovsg/FormSG/pull/8670)
- fix: updated payment pdf to include gst [`#8672`](https://github.com/opengovsg/FormSG/pull/8672)
- build: merge release v6.234.0 to develop [`#8674`](https://github.com/opengovsg/FormSG/pull/8674)
- build: release v6.234.0 [`#8669`](https://github.com/opengovsg/FormSG/pull/8669)
- chore: bump version to v6.235.0 [`71968b8`](https://github.com/opengovsg/FormSG/commit/71968b83f518408d02e53771c2f5479ed207ade3)

#### [v6.234.0](https://github.com/opengovsg/FormSG/compare/v6.233.0...v6.234.0)

> 3 September 2025

- fix(ui): highContrast fixes for basic fields [`#8665`](https://github.com/opengovsg/FormSG/pull/8665)
- fix(ui): AttachmentField force override on focus [`#8630`](https://github.com/opengovsg/FormSG/pull/8630)
- fix(ui): respondent copy padding [`#8668`](https://github.com/opengovsg/FormSG/pull/8668)
- build: merge release v6.233.0 to develop [`#8667`](https://github.com/opengovsg/FormSG/pull/8667)
- build: release v6.233.0 [`#8666`](https://github.com/opengovsg/FormSG/pull/8666)
- chore: bump version to v6.234.0 [`4004bd1`](https://github.com/opengovsg/FormSG/commit/4004bd14c2616e20f5fc037aa45aea9ac4499931)

#### [v6.233.0](https://github.com/opengovsg/FormSG/compare/v6.232.0...v6.233.0)

> 2 September 2025

- feat: log feedback submission [`#8664`](https://github.com/opengovsg/FormSG/pull/8664)
- build: merge release v6.232.0 to develop [`#8663`](https://github.com/opengovsg/FormSG/pull/8663)
- build: release v6.232.0 [`#8662`](https://github.com/opengovsg/FormSG/pull/8662)
- chore: bump version to v6.233.0 [`41a7e36`](https://github.com/opengovsg/FormSG/commit/41a7e363d7f0e5383600c523817f4b34c047e3ff)

#### [v6.232.0](https://github.com/opengovsg/FormSG/compare/v6.231.0...v6.232.0)

> 1 September 2025

- feat: enable mrf webhooks [`#8624`](https://github.com/opengovsg/FormSG/pull/8624)
- feat: signature v1.2 [`#8636`](https://github.com/opengovsg/FormSG/pull/8636)
- fix(deps): bump libphonenumber-js from 1.12.14 to 1.12.15 in /shared [`#8658`](https://github.com/opengovsg/FormSG/pull/8658)
- build: merge release v6.230.1 to develop [`#8657`](https://github.com/opengovsg/FormSG/pull/8657)
- build: release v6.231.0 [`#8656`](https://github.com/opengovsg/FormSG/pull/8656)
- chore: bump version to v6.232.0 [`2410f72`](https://github.com/opengovsg/FormSG/commit/2410f72a797fd112096469e9aad5e4364b9e8fe5)

#### [v6.231.0](https://github.com/opengovsg/FormSG/compare/v6.230.0...v6.231.0)

> 28 August 2025

- chore(test): page level delays, inherit msw handlers [`#8651`](https://github.com/opengovsg/FormSG/pull/8651)
- chore(deps): remove unused frontend deps [`#8647`](https://github.com/opengovsg/FormSG/pull/8647)
- chore(tests): upgrade msw, msw-storybook-addon, storybook [`#8648`](https://github.com/opengovsg/FormSG/pull/8648)
- build(deps): bump form-data from 4.0.0 to 4.0.4 in /frontend [`#8650`](https://github.com/opengovsg/FormSG/pull/8650)
- fix(deps): bump libphonenumber-js from 1.12.13 to 1.12.14 in /shared [`#8655`](https://github.com/opengovsg/FormSG/pull/8655)
- feat: remove staging-alt deployment to eb [`#8645`](https://github.com/opengovsg/FormSG/pull/8645)
- chore(compose): use composev2 logging attributes [`#8646`](https://github.com/opengovsg/FormSG/pull/8646)
- fix: ignore secret key content [`#8644`](https://github.com/opengovsg/FormSG/pull/8644)
- build: merge release v6.230.1 to develop [`#8643`](https://github.com/opengovsg/FormSG/pull/8643)
- build: release v6.230.1 [`#8642`](https://github.com/opengovsg/FormSG/pull/8642)
- fix: ensure signature field is not empty before attempting to generat… [`#8641`](https://github.com/opengovsg/FormSG/pull/8641)
- build: merge release v6.230.0 to develop [`#8639`](https://github.com/opengovsg/FormSG/pull/8639)
- build: release v6.230.0 [`#8638`](https://github.com/opengovsg/FormSG/pull/8638)
- chore: bump version to v6.231.0 [`71113a0`](https://github.com/opengovsg/FormSG/commit/71113a0bcc6dcdd6493d4de2270ee70e59f73485)
- chore: bump version to v6.230.1 [`e970989`](https://github.com/opengovsg/FormSG/commit/e970989f7aa04fc09d9bf223a48010f9cd7a1de1)

#### [v6.230.0](https://github.com/opengovsg/FormSG/compare/v6.229.0...v6.230.0)

> 25 August 2025

- fix: ongoing mrf not using snapshotted mrf values [`#8633`](https://github.com/opengovsg/FormSG/pull/8633)
- build: merge release v6.229.0 to develop [`#8635`](https://github.com/opengovsg/FormSG/pull/8635)
- build(deps): bump sha.js from 2.4.11 to 2.4.12 in /frontend [`#8632`](https://github.com/opengovsg/FormSG/pull/8632)
- build: release v6.229.0 [`#8634`](https://github.com/opengovsg/FormSG/pull/8634)
- chore: bump version to v6.230.0 [`0d2523e`](https://github.com/opengovsg/FormSG/commit/0d2523ea8d41f3e4070d1f3976eb07dcaca099bc)

#### [v6.229.0](https://github.com/opengovsg/FormSG/compare/v6.228.0...v6.229.0)

> 22 August 2025

- fix: mrf workflow overflow error [`#8631`](https://github.com/opengovsg/FormSG/pull/8631)
- build: merge release al2 v6.225.0 to develop [`#8629`](https://github.com/opengovsg/FormSG/pull/8629)
- build: release v6.228.0 [`#8628`](https://github.com/opengovsg/FormSG/pull/8628)
- chore: bump version to v6.229.0 [`819702c`](https://github.com/opengovsg/FormSG/commit/819702c653eb40f111865a17921acc8030c841d4)

#### [v6.228.0](https://github.com/opengovsg/FormSG/compare/v6.227.0...v6.228.0)

> 21 August 2025

- feat: signature v1.1 [`#8611`](https://github.com/opengovsg/FormSG/pull/8611)
- chore: linting, notes [`#8625`](https://github.com/opengovsg/FormSG/pull/8625)
- fix(deps): bump libphonenumber-js from 1.12.12 to 1.12.13 in /shared [`#8627`](https://github.com/opengovsg/FormSG/pull/8627)
- build: merge release v6.227.0 to develop [`#8623`](https://github.com/opengovsg/FormSG/pull/8623)
- build: release v6.227.0 [`#8622`](https://github.com/opengovsg/FormSG/pull/8622)
- chore: bump version to v6.228.0 [`de8220d`](https://github.com/opengovsg/FormSG/commit/de8220dd2de73548d93a307cb94f15b12626c7c3)

#### [v6.227.0](https://github.com/opengovsg/FormSG/compare/v6.226.0...v6.227.0)

> 20 August 2025

- feat: stg alt setup [`#8594`](https://github.com/opengovsg/FormSG/pull/8594)
- feat: remove whiteout [`#8619`](https://github.com/opengovsg/FormSG/pull/8619)
- build: merge release al2 v6.226.0 to develop [`#8621`](https://github.com/opengovsg/FormSG/pull/8621)
- build: release v6.226.0 [`#8618`](https://github.com/opengovsg/FormSG/pull/8618)
- chore: bump version to v6.227.0 [`5c564ec`](https://github.com/opengovsg/FormSG/commit/5c564ecf253ffde77c08cafb2934563899ea93b8)

#### [v6.226.0](https://github.com/opengovsg/FormSG/compare/v6.225.0...v6.226.0)

> 19 August 2025

- fix: omit signature field from mfb creation [`#8617`](https://github.com/opengovsg/FormSG/pull/8617)
- feat: email mode post migration removing [`#8616`](https://github.com/opengovsg/FormSG/pull/8616)
- build: merge release al2 v6.225.0 to develop [`#8615`](https://github.com/opengovsg/FormSG/pull/8615)
- build: release v6.225.0 [`#8614`](https://github.com/opengovsg/FormSG/pull/8614)
- chore: bump version to v6.226.0 [`e9f5128`](https://github.com/opengovsg/FormSG/commit/e9f5128a660cc29d3439edfb24b56ad59f1965ae)

#### [v6.225.0](https://github.com/opengovsg/FormSG/compare/v6.224.1...v6.225.0)

> 18 August 2025

- fix: bug fix status tracker to strip nextStepRecipientEmails  [`#8613`](https://github.com/opengovsg/FormSG/pull/8613)
- fix(login): remove unintended negation for myinfo login [`#8612`](https://github.com/opengovsg/FormSG/pull/8612)
- build: merge release al2 v6.224.1 to develop  [`#8607`](https://github.com/opengovsg/FormSG/pull/8607)
- fix(deps): bump libphonenumber-js from 1.12.11 to 1.12.12 in /shared [`#8610`](https://github.com/opengovsg/FormSG/pull/8610)
- build: release v6.224.1 [`#8609`](https://github.com/opengovsg/FormSG/pull/8609)
- fix(deps): bump libphonenumber-js from 1.12.10 to 1.12.11 in /shared [`#8606`](https://github.com/opengovsg/FormSG/pull/8606)
- chore: bump version to v6.225.0 [`6625a6e`](https://github.com/opengovsg/FormSG/commit/6625a6e4fb32fba9e72c1b69d993e4b300fe51ae)

#### [v6.224.1](https://github.com/opengovsg/FormSG/compare/v6.224.0...v6.224.1)

> 14 August 2025

- hotfix: add forwarded query param to myinfo and sgid joi validators [`#8608`](https://github.com/opengovsg/FormSG/pull/8608)
- build: release v6.224.0 [`#8604`](https://github.com/opengovsg/FormSG/pull/8604)
- chore: bump version to 6.224.1 [`c2d393f`](https://github.com/opengovsg/FormSG/commit/c2d393f8e528b9313fb7d469523f34f03d26f9f0)

#### [v6.224.0](https://github.com/opengovsg/FormSG/compare/v6.223.0...v6.224.0)

> 13 August 2025

- fix: enable auth callback forwarding [`#8581`](https://github.com/opengovsg/FormSG/pull/8581)
- build: merge release al2 v6.223.0 to develop [`#8603`](https://github.com/opengovsg/FormSG/pull/8603)
- build: release v6.223.0 [`#8602`](https://github.com/opengovsg/FormSG/pull/8602)
- chore: bump version to v6.224.0 [`1b1ec59`](https://github.com/opengovsg/FormSG/commit/1b1ec59238040e66cc31ddac6fdaa226e2d8227c)

#### [v6.223.0](https://github.com/opengovsg/FormSG/compare/v6.222.0...v6.223.0)

> 13 August 2025

- feat: status tracker v1.2 [`#8599`](https://github.com/opengovsg/FormSG/pull/8599)
- chore: remove eb uat target [`#8601`](https://github.com/opengovsg/FormSG/pull/8601)
- chore: remove email from playwright projects [`#8600`](https://github.com/opengovsg/FormSG/pull/8600)
- build: merge release v6.222.0 to develop [`#8597`](https://github.com/opengovsg/FormSG/pull/8597)
- build: release v6.222.0 [`#8595`](https://github.com/opengovsg/FormSG/pull/8595)
- chore: bump version to v6.223.0 [`20d2508`](https://github.com/opengovsg/FormSG/commit/20d25083a51a8c19fc3b98ed31e74c6ede2458d5)

#### [v6.222.0](https://github.com/opengovsg/FormSG/compare/v6.221.0...v6.222.0)

> 7 August 2025

- feat: Signature field beta [`#8558`](https://github.com/opengovsg/FormSG/pull/8558)
- chore(deps-dev): bump eslint-plugin-prettier from 5.5.1 to 5.5.4 in /shared [`#8592`](https://github.com/opengovsg/FormSG/pull/8592)
- build: merge release v6.221.0 to develop [`#8591`](https://github.com/opengovsg/FormSG/pull/8591)
- build: release v6.221.0 [`#8590`](https://github.com/opengovsg/FormSG/pull/8590)
- chore: bump version to v6.222.0 [`d9d43da`](https://github.com/opengovsg/FormSG/commit/d9d43da7a6a57deb5b36a9b5ec855261ef8b174e)

#### [v6.221.0](https://github.com/opengovsg/FormSG/compare/v6.220.0...v6.221.0)

> 6 August 2025

- feat(i18n): field validation rules [`#8340`](https://github.com/opengovsg/FormSG/pull/8340)
- feat: add country eswantini [`#8588`](https://github.com/opengovsg/FormSG/pull/8588)
- feat(sso): internal release [`#8576`](https://github.com/opengovsg/FormSG/pull/8576)
- build: merge release v6.220.0 to develop [`#8579`](https://github.com/opengovsg/FormSG/pull/8579)
- build: release v6.220.0 [`#8586`](https://github.com/opengovsg/FormSG/pull/8586)
- fix: handle undefined children value [`#8585`](https://github.com/opengovsg/FormSG/pull/8585)
- fix: nvmrc version [`#8584`](https://github.com/opengovsg/FormSG/pull/8584)
- docs(readme): update stuff [`#8578`](https://github.com/opengovsg/FormSG/pull/8578)
- build: release v6.220.0 [`#8577`](https://github.com/opengovsg/FormSG/pull/8577)
- chore: bump version to v6.220.0 [`c6a28f1`](https://github.com/opengovsg/FormSG/commit/c6a28f1e352f3396e23739d85172d4b51f21b9e4)
- chore: bump version to v6.221.0 [`5a5cab9`](https://github.com/opengovsg/FormSG/commit/5a5cab9d420c92925cb8455de2577b4be5469cdb)

#### [v6.220.0](https://github.com/opengovsg/FormSG/compare/v6.219.0...v6.220.0)

> 29 July 2025

- feat: update node / linux base [`#8489`](https://github.com/opengovsg/FormSG/pull/8489)
- feat: reduce virus scanner lambda size to 128MB [`#8569`](https://github.com/opengovsg/FormSG/pull/8569)
- feat: test design drawer form title [`#8537`](https://github.com/opengovsg/FormSG/pull/8537)
- build: merge release v6.219.0 to develop [`#8575`](https://github.com/opengovsg/FormSG/pull/8575)
- build: release v6.219.0 [`#8573`](https://github.com/opengovsg/FormSG/pull/8573)
- chore: bump version to v6.220.0 [`cec1ef1`](https://github.com/opengovsg/FormSG/commit/cec1ef14aa5e33da90d279f1263eb0fa39a965ab)

#### [v6.219.0](https://github.com/opengovsg/FormSG/compare/v6.218.0...v6.219.0)

> 28 July 2025

- fix: resolve bug on radio field bug fix [`#8574`](https://github.com/opengovsg/FormSG/pull/8574)
- fix: radio fields logic bug [`#8568`](https://github.com/opengovsg/FormSG/pull/8568)
- chore: add south sudan, north macedonia [`#8570`](https://github.com/opengovsg/FormSG/pull/8570)
- fix: optional est time taken [`#8567`](https://github.com/opengovsg/FormSG/pull/8567)
- build: merge release v6.218.0 to develop [`#8566`](https://github.com/opengovsg/FormSG/pull/8566)
- build: release v6.218.0 [`#8564`](https://github.com/opengovsg/FormSG/pull/8564)
- chore: bump version to v6.219.0 [`8110ab8`](https://github.com/opengovsg/FormSG/commit/8110ab8b499e81fabc02c4f6da11da2e878bac56)

#### [v6.218.0](https://github.com/opengovsg/FormSG/compare/v6.217.0...v6.218.0)

> 23 July 2025

- feat: remove base64 of iac file string content [`#8557`](https://github.com/opengovsg/FormSG/pull/8557)
- fix(deps): bump on-headers, compression, express-session and morgan [`#8553`](https://github.com/opengovsg/FormSG/pull/8553)
- build(deps): bump form-data from 4.0.0 to 4.0.4 in /frontend [`#8559`](https://github.com/opengovsg/FormSG/pull/8559)
- chore(deps-dev): bump form-data from 4.0.0 to 4.0.4 [`#8560`](https://github.com/opengovsg/FormSG/pull/8560)
- docs(deploy): add MVP structure and content [`#8515`](https://github.com/opengovsg/FormSG/pull/8515)
- build: merge release v6.217.0 to develop [`#8551`](https://github.com/opengovsg/FormSG/pull/8551)
- build: release v6.217.0 [`#8550`](https://github.com/opengovsg/FormSG/pull/8550)
- chore: bump version to v6.218.0 [`ec6f64e`](https://github.com/opengovsg/FormSG/commit/ec6f64e9faca3dad12c425a52b630cf2641ac040)

#### [v6.217.0](https://github.com/opengovsg/FormSG/compare/v6.216.0...v6.217.0)

> 17 July 2025

- feat: make logs consistent for email type and add bounceSubType [`#8545`](https://github.com/opengovsg/FormSG/pull/8545)
- build: release v6.216.0 [`#8544`](https://github.com/opengovsg/FormSG/pull/8544)
- chore: bump version to v6.217.0 [`45e0426`](https://github.com/opengovsg/FormSG/commit/45e042669d8fca3635784b79bff8b977467b62cf)
- Merge pull request #8548 from opengovsg/release-al2 [`0f6f32d`](https://github.com/opengovsg/FormSG/commit/0f6f32d80732f685b3ab967608148fb0aa03dcca)

#### [v6.216.0](https://github.com/opengovsg/FormSG/compare/v6.215.0...v6.216.0)

> 15 July 2025

- fix(deps): bump libphonenumber-js from 1.12.9 to 1.12.10 in /shared [`#8542`](https://github.com/opengovsg/FormSG/pull/8542)
- feat: support intranet cidr entries [`#8536`](https://github.com/opengovsg/FormSG/pull/8536)
- build: merge release v6.215.0 to develop [`#8535`](https://github.com/opengovsg/FormSG/pull/8535)
- chore(deps): bump next from 15.3.2 to 15.3.4 in /react-email-preview [`#8524`](https://github.com/opengovsg/FormSG/pull/8524)
- fix(deps): bump next from 15.3.2 to 15.3.4 [`#8525`](https://github.com/opengovsg/FormSG/pull/8525)
- feat(i18n): extract text from admin form responses [`#8497`](https://github.com/opengovsg/FormSG/pull/8497)
- build: release v6.215.0 [`#8532`](https://github.com/opengovsg/FormSG/pull/8532)
- build: release v6.214.0 [`#8528`](https://github.com/opengovsg/FormSG/pull/8528)
- chore: bump version to v6.216.0 [`3930f7b`](https://github.com/opengovsg/FormSG/commit/3930f7be3a67e5e79657640a07d3f682afc581a4)
- resolved merge conflicts [`227fc86`](https://github.com/opengovsg/FormSG/commit/227fc865a9410f57c029c15bfd6a79ff2ae97a93)
- chore: bump version to v6.214.0 [`82d6290`](https://github.com/opengovsg/FormSG/commit/82d629090a24afe686114bafecd97befd3058902)

#### [v6.215.0](https://github.com/opengovsg/FormSG/compare/v6.214.0...v6.215.0)

> 8 July 2025

- build: release al2 back to develop [`#8531`](https://github.com/opengovsg/FormSG/pull/8531)
- fix: status tracker improvements [`#8529`](https://github.com/opengovsg/FormSG/pull/8529)
- chore(deps-dev): bump prettier from 3.6.1 to 3.6.2 in /shared [`#8513`](https://github.com/opengovsg/FormSG/pull/8513)
- chore(deps-dev): bump @types/lodash from 4.17.19 to 4.17.20 in /shared [`#8518`](https://github.com/opengovsg/FormSG/pull/8518)
- chore: bump version to v6.215.0 [`c1dd170`](https://github.com/opengovsg/FormSG/commit/c1dd170261c48167b1e6650be2f772913caecdf3)

#### [v6.214.0](https://github.com/opengovsg/FormSG/compare/v6.213.1...v6.214.0)

> 7 July 2025

- feat: mobile btn v3 [`#8493`](https://github.com/opengovsg/FormSG/pull/8493)
- build: merge release al2 to develop [`#8523`](https://github.com/opengovsg/FormSG/pull/8523)
- build: release v6.213.1 [`#8527`](https://github.com/opengovsg/FormSG/pull/8527)
- chore: bump version to v6.214.0 [`82d6290`](https://github.com/opengovsg/FormSG/commit/82d629090a24afe686114bafecd97befd3058902)

#### [v6.213.1](https://github.com/opengovsg/FormSG/compare/v6.213.0...v6.213.1)

> 4 July 2025

- fix: replace id with _id for saveIfSubmitterIdIsUnique [`#8526`](https://github.com/opengovsg/FormSG/pull/8526)
- build: release v6.213.0 [`#8522`](https://github.com/opengovsg/FormSG/pull/8522)
- build: release v6.212.1 [`#8520`](https://github.com/opengovsg/FormSG/pull/8520)
- fix: status tracker header, footer and copy changes [`#8519`](https://github.com/opengovsg/FormSG/pull/8519)
- build: release v6.212.0 [`#8516`](https://github.com/opengovsg/FormSG/pull/8516)
- chore: bump version to 6.213.1 [`9ee0e48`](https://github.com/opengovsg/FormSG/commit/9ee0e480f20c90ad8bbfd8f7998d31353d71e18d)
- chore: bump version to 6.212.1 [`d98f42f`](https://github.com/opengovsg/FormSG/commit/d98f42fc255e74dcdb84ed434e206537ed7bbf38)
- chore: bump version to v6.212.0 [`ad2d1ec`](https://github.com/opengovsg/FormSG/commit/ad2d1ecb54379c1fb7232c53b54bd5e56a8179a4)

#### [v6.213.0](https://github.com/opengovsg/FormSG/compare/v6.212.1...v6.213.0)

> 2 July 2025

- build: merge release-al2 to develop [`#8521`](https://github.com/opengovsg/FormSG/pull/8521)
- fix: hide hidden fields in respondent facing email confimations [`#8486`](https://github.com/opengovsg/FormSG/pull/8486)
- chore: bump version to v6.213.0 [`e321907`](https://github.com/opengovsg/FormSG/commit/e32190707fc0e9532cded77dca5de818859f186a)

#### [v6.212.1](https://github.com/opengovsg/FormSG/compare/v6.212.0...v6.212.1)

> 2 July 2025

- fix: status tracker header, footer and copy changes [`#8519`](https://github.com/opengovsg/FormSG/pull/8519)
- build: release v6.212.0 [`#8516`](https://github.com/opengovsg/FormSG/pull/8516)
- chore: bump version to 6.212.1 [`d98f42f`](https://github.com/opengovsg/FormSG/commit/d98f42fc255e74dcdb84ed434e206537ed7bbf38)

#### [v6.212.0](https://github.com/opengovsg/FormSG/compare/v6.211.0...v6.212.0)

> 1 July 2025

- feat: status tracker pilot [`#8469`](https://github.com/opengovsg/FormSG/pull/8469)
- feat: improve email mode deprecation banner [`#8514`](https://github.com/opengovsg/FormSG/pull/8514)
- chore(deps-dev): bump @types/lodash from 4.17.18 to 4.17.19 in /shared [`#8509`](https://github.com/opengovsg/FormSG/pull/8509)
- build: merge release v6.211.0 to develop [`#8510`](https://github.com/opengovsg/FormSG/pull/8510)
- build: release v6.211.0 [`#8507`](https://github.com/opengovsg/FormSG/pull/8507)
- chore: bump version to v6.212.0 [`ad2d1ec`](https://github.com/opengovsg/FormSG/commit/ad2d1ecb54379c1fb7232c53b54bd5e56a8179a4)

#### [v6.211.0](https://github.com/opengovsg/FormSG/compare/v6.210.0...v6.211.0)

> 26 June 2025

- chore(deps-dev): bump eslint-plugin-prettier from 5.4.1 to 5.5.1 in /shared [`#8505`](https://github.com/opengovsg/FormSG/pull/8505)
- chore(deps-dev): bump prettier from 3.6.0 to 3.6.1 in /shared [`#8506`](https://github.com/opengovsg/FormSG/pull/8506)
- feat: update govtmast [`#8490`](https://github.com/opengovsg/FormSG/pull/8490)
- build: merge release v6.210.0 to develop [`#8503`](https://github.com/opengovsg/FormSG/pull/8503)
- chore(deps): bump pbkdf2 from 3.1.2 to 3.1.3 in /frontend [`#8501`](https://github.com/opengovsg/FormSG/pull/8501)
- build: release v6.210.0 [`#8502`](https://github.com/opengovsg/FormSG/pull/8502)
- chore: bump version to v6.211.0 [`bee0f86`](https://github.com/opengovsg/FormSG/commit/bee0f86f7c499753c8077a451d2d09d193c22506)

#### [v6.210.0](https://github.com/opengovsg/FormSG/compare/v6.209.1...v6.210.0)

> 24 June 2025

- fix: increase express keepalivetimeout [`#8500`](https://github.com/opengovsg/FormSG/pull/8500)
- chore(deps-dev): bump prettier from 3.3.3 to 3.6.0 in /shared [`#8499`](https://github.com/opengovsg/FormSG/pull/8499)
- feat: fail ci if cache miss [`#8491`](https://github.com/opengovsg/FormSG/pull/8491)
- build: merge release v6.209.1 to develop [`#8498`](https://github.com/opengovsg/FormSG/pull/8498)
- fix: admin forms download path [`#8496`](https://github.com/opengovsg/FormSG/pull/8496)
- fix: handle cf issued challenge on AJAX requests [`#8476`](https://github.com/opengovsg/FormSG/pull/8476)
- build: release v6.209.1 [`#8495`](https://github.com/opengovsg/FormSG/pull/8495)
- feat: sync countries from country selector [`#8482`](https://github.com/opengovsg/FormSG/pull/8482)
- chore(deps-dev): bump @types/lodash from 4.17.17 to 4.17.18 in /shared [`#8488`](https://github.com/opengovsg/FormSG/pull/8488)
- chore: bump version to v6.210.0 [`72f3df2`](https://github.com/opengovsg/FormSG/commit/72f3df2a6f48fabb1e78af9d9c4e63bbf0e53787)

#### [v6.209.1](https://github.com/opengovsg/FormSG/compare/v6.209.0...v6.209.1)

> 23 June 2025

- fix: mongoose issues [`#8492`](https://github.com/opengovsg/FormSG/pull/8492)
- build: release v6.209.0 [`#8487`](https://github.com/opengovsg/FormSG/pull/8487)
- chore: bump version to 6.209.1 [`2a91012`](https://github.com/opengovsg/FormSG/commit/2a91012c32b37f796e515e8b410f4b44124773db)

#### [v6.209.0](https://github.com/opengovsg/FormSG/compare/v6.208.0...v6.209.0)

> 18 June 2025

- chore: mongoose version upgrade [`#8436`](https://github.com/opengovsg/FormSG/pull/8436)
- fix: checkbox validation bug [`#8478`](https://github.com/opengovsg/FormSG/pull/8478)
- feat: add friendly message for cf intercepts [`#8485`](https://github.com/opengovsg/FormSG/pull/8485)
- feat(i18n): extract text from workspace elements [`#8444`](https://github.com/opengovsg/FormSG/pull/8444)
- build: merge release v6.208.0 to develop [`#8481`](https://github.com/opengovsg/FormSG/pull/8481)
- fix: onboarding and bootstrapping issues [`#8480`](https://github.com/opengovsg/FormSG/pull/8480)
- build: release v6.208.0 [`#8479`](https://github.com/opengovsg/FormSG/pull/8479)
- chore: bump version to v6.209.0 [`e5b3f17`](https://github.com/opengovsg/FormSG/commit/e5b3f177a3238aa4e45008cb040c0716e80b3ea1)

#### [v6.208.0](https://github.com/opengovsg/FormSG/compare/v6.207.0...v6.208.0)

> 17 June 2025

- build: merge release v6.207.0 to develop [`#8474`](https://github.com/opengovsg/FormSG/pull/8474)
- feat: magic form builder remove beta badge [`#8475`](https://github.com/opengovsg/FormSG/pull/8475)
- build: release v6.207.0 [`#8473`](https://github.com/opengovsg/FormSG/pull/8473)
- chore: bump version to v6.208.0 [`2ba08ba`](https://github.com/opengovsg/FormSG/commit/2ba08ba36e6782a8e41d63b6c69738114e17954a)

#### [v6.207.0](https://github.com/opengovsg/FormSG/compare/v6.206.0...v6.207.0)

> 16 June 2025

- build: merge release v6.206.0 to develop [`#8472`](https://github.com/opengovsg/FormSG/pull/8472)
- feat(countryfield): updating country names and list on country list for intl mobile numbers, myinfo [`#8471`](https://github.com/opengovsg/FormSG/pull/8471)
- chore(deps): bump tar-fs from 2.1.2 to 2.1.3 in /frontend [`#8458`](https://github.com/opengovsg/FormSG/pull/8458)
- fix(deps): bump libphonenumber-js from 1.12.8 to 1.12.9 in /shared [`#8466`](https://github.com/opengovsg/FormSG/pull/8466)
- build: release v6.206.0 [`#8464`](https://github.com/opengovsg/FormSG/pull/8464)
- chore: bump version to v6.207.0 [`24ca7e8`](https://github.com/opengovsg/FormSG/commit/24ca7e8e8ad6d42f2dfd3ad4223fcc3809e79272)

#### [v6.206.0](https://github.com/opengovsg/FormSG/compare/v6.205.0...v6.206.0)

> 5 June 2025

- fix: retain isForceConvertToStorageMode for email mode form converts [`#8463`](https://github.com/opengovsg/FormSG/pull/8463)
- build: merge release v6.205.0 to develop [`#8461`](https://github.com/opengovsg/FormSG/pull/8461)
- build: release v6.205.0 [`#8460`](https://github.com/opengovsg/FormSG/pull/8460)
- chore: bump version to v6.206.0 [`b121e2f`](https://github.com/opengovsg/FormSG/commit/b121e2ff3234ebf09f14d90dbf631297bd44c606)

#### [v6.205.0](https://github.com/opengovsg/FormSG/compare/v6.204.0...v6.205.0)

> 4 June 2025

- feat: convert email to storage mode directly [`#8385`](https://github.com/opengovsg/FormSG/pull/8385)
- build: merge release v6.204.0 to develop [`#8457`](https://github.com/opengovsg/FormSG/pull/8457)
- build: release v6.204.0 [`#8446`](https://github.com/opengovsg/FormSG/pull/8446)
- chore: bump version to v6.205.0 [`ea6fda1`](https://github.com/opengovsg/FormSG/commit/ea6fda11a1ec4375b269d8e5cf88d9c09392a4a3)

#### [v6.204.0](https://github.com/opengovsg/FormSG/compare/v6.203.0...v6.204.0)

> 3 June 2025

- feat: add gh scripts to deploy production to iac [`#8370`](https://github.com/opengovsg/FormSG/pull/8370)
- fix: only send mrf rc when has respondent emails [`#8412`](https://github.com/opengovsg/FormSG/pull/8412)
- build: merge release v6.203.0 into develop [`#8442`](https://github.com/opengovsg/FormSG/pull/8442)
- chore(deps-dev): bump @playwright/test from 1.49.0 to 1.52.0 [`#8432`](https://github.com/opengovsg/FormSG/pull/8432)
- chore(deps-dev): bump eslint-plugin-prettier from 5.4.0 to 5.4.1 in /shared [`#8440`](https://github.com/opengovsg/FormSG/pull/8440)
- feat: add error count metric  [`#8425`](https://github.com/opengovsg/FormSG/pull/8425)
- build: release v6.203.0 [`#8409`](https://github.com/opengovsg/FormSG/pull/8409)
- fix(deps): bump zod from 3.25.30 to 3.25.32 in /shared [`#8433`](https://github.com/opengovsg/FormSG/pull/8433)
- fix(deps): bump validator from 13.15.0 to 13.15.15 in /shared [`#8434`](https://github.com/opengovsg/FormSG/pull/8434)
- feat(i18n): extract text from feedback page [`#8349`](https://github.com/opengovsg/FormSG/pull/8349)
- chore: update react-email deps [`#8406`](https://github.com/opengovsg/FormSG/pull/8406)
- fix(deps): bump zod from 3.25.28 to 3.25.30 in /shared [`#8427`](https://github.com/opengovsg/FormSG/pull/8427)
- fix(deps): bump zod from 3.25.20 to 3.25.28 in /shared [`#8422`](https://github.com/opengovsg/FormSG/pull/8422)
- fix(deps): bump zod from 3.25.17 to 3.25.20 in /shared [`#8411`](https://github.com/opengovsg/FormSG/pull/8411)
- chore: bump version to v6.204.0 [`162f9c6`](https://github.com/opengovsg/FormSG/commit/162f9c65764ddcd8e2dfcf489d2b637a81373691)

#### [v6.203.0](https://github.com/opengovsg/FormSG/compare/v6.202.0...v6.203.0)

> 22 May 2025

- feat: add specific error messages for guardduty virus scan [`#8408`](https://github.com/opengovsg/FormSG/pull/8408)
- fix(deps): bump zod from 3.25.7 to 3.25.17 in /shared [`#8407`](https://github.com/opengovsg/FormSG/pull/8407)
- build: merge release v6.202.0 to develop [`#8405`](https://github.com/opengovsg/FormSG/pull/8405)
- feat: add iac tag [`#8403`](https://github.com/opengovsg/FormSG/pull/8403)
- feat: add error span tag for dd retention filter to index [`#8402`](https://github.com/opengovsg/FormSG/pull/8402)
- build: release v6.202.0 [`#8401`](https://github.com/opengovsg/FormSG/pull/8401)
- chore: bump version to v6.203.0 [`fa0d417`](https://github.com/opengovsg/FormSG/commit/fa0d4178044d022d0acc097af13e377b7a37d292)

#### [v6.202.0](https://github.com/opengovsg/FormSG/compare/v6.201.0...v6.202.0)

> 21 May 2025

- feat: respondent copy v2 [`#8366`](https://github.com/opengovsg/FormSG/pull/8366)
- fix: softblock of FRM-2017 to stop duplicate firing of payment webhooks [`#8389`](https://github.com/opengovsg/FormSG/pull/8389)
- fix(deps): bump zod from 3.25.3 to 3.25.7 in /shared [`#8398`](https://github.com/opengovsg/FormSG/pull/8398)
- chore(deps-dev): bump @types/lodash from 4.17.15 to 4.17.17 in /shared [`#8399`](https://github.com/opengovsg/FormSG/pull/8399)
- chore(deps-dev): bump eslint-config-prettier from 10.1.2 to 10.1.5 in /shared [`#8384`](https://github.com/opengovsg/FormSG/pull/8384)
- fix(submit): reduce log pollution by only logging when email is sent [`#8397`](https://github.com/opengovsg/FormSG/pull/8397)
- fix(deps): bump zod from 3.24.4 to 3.25.3 in /shared [`#8392`](https://github.com/opengovsg/FormSG/pull/8392)
- chore(deps): bump esbuild, react-email and storybook in /react-email-preview [`#8308`](https://github.com/opengovsg/FormSG/pull/8308)
- fix(deps): bump multer from 1.4.5-lts.1 to 2.0.0 [`#8393`](https://github.com/opengovsg/FormSG/pull/8393)
- fix(deps): bump libphonenumber-js from 1.12.7 to 1.12.8 in /shared [`#8380`](https://github.com/opengovsg/FormSG/pull/8380)
- docs(i18n): TRANSLATION.md [`#8386`](https://github.com/opengovsg/FormSG/pull/8386)
- feat: support ssm undefined placeholder and update task def [`#8379`](https://github.com/opengovsg/FormSG/pull/8379)
- build: merge release v.201.0 to develop [`#8375`](https://github.com/opengovsg/FormSG/pull/8375)
- chore: remove unused ssm keys [`#8376`](https://github.com/opengovsg/FormSG/pull/8376)
- build: release v6.201.0 [`#8374`](https://github.com/opengovsg/FormSG/pull/8374)
- chore: bump version to v6.202.0 [`84751cd`](https://github.com/opengovsg/FormSG/commit/84751cd24144d7afd4f4f14da21b4a9b101143f0)

#### [v6.201.0](https://github.com/opengovsg/FormSG/compare/v6.200.0...v6.201.0)

> 7 May 2025

- feat: uat iac migration [`#8315`](https://github.com/opengovsg/FormSG/pull/8315)
- chore(deps-dev): bump eslint-plugin-prettier from 5.2.6 to 5.4.0 in /shared [`#8364`](https://github.com/opengovsg/FormSG/pull/8364)
- fix(deps): bump zod from 3.24.3 to 3.24.4 in /shared [`#8365`](https://github.com/opengovsg/FormSG/pull/8365)
- build(deps-dev): bump vite from 5.4.18 to 5.4.19 in /frontend [`#8373`](https://github.com/opengovsg/FormSG/pull/8373)
- fix(deps): bump type-fest from 4.40.1 to 4.41.0 in /shared [`#8372`](https://github.com/opengovsg/FormSG/pull/8372)
- fix: update findPaymentById to always have primary read preference [`#8371`](https://github.com/opengovsg/FormSG/pull/8371)
- build: merge release v6.200.0 back to develop [`#8369`](https://github.com/opengovsg/FormSG/pull/8369)
- build: release v6.200.0 [`#8368`](https://github.com/opengovsg/FormSG/pull/8368)
- chore: bump version to v6.201.0 [`2619d41`](https://github.com/opengovsg/FormSG/commit/2619d41f1e06e80168da71c5aa1790631389061a)

#### [v6.200.0](https://github.com/opengovsg/FormSG/compare/v6.199.1...v6.200.0)

> 6 May 2025

- feat: cloud confi and sens high copy changes [`#8363`](https://github.com/opengovsg/FormSG/pull/8363)
- chore: remove mrf cond routing flag for GA release [`#8357`](https://github.com/opengovsg/FormSG/pull/8357)
- build: merge release v6.199.0 to develop [`#8355`](https://github.com/opengovsg/FormSG/pull/8355)
- hotfix(payment): remove dedup event (#8358) [`#8359`](https://github.com/opengovsg/FormSG/pull/8359)
- chore: bump version to v6.200.0 [`a1eda0d`](https://github.com/opengovsg/FormSG/commit/a1eda0d1822f5762b31137f3468f2961958dcf1d)

#### [v6.199.1](https://github.com/opengovsg/FormSG/compare/v6.199.0...v6.199.1)

> 30 April 2025

- fix(payment): remove dedup event [`#8358`](https://github.com/opengovsg/FormSG/pull/8358)
- build: release v6.199.0 [`#8354`](https://github.com/opengovsg/FormSG/pull/8354)
- chore: bump version to v6.199.1 [`9a7050f`](https://github.com/opengovsg/FormSG/commit/9a7050faf8b9f5cc6b799a4052214bf9b619b922)

#### [v6.199.0](https://github.com/opengovsg/FormSG/compare/v6.198.0...v6.199.0)

> 30 April 2025

- chore: turn off react-refresh on non-relevant files [`#8352`](https://github.com/opengovsg/FormSG/pull/8352)
- feat: cond routing v2 [`#8248`](https://github.com/opengovsg/FormSG/pull/8248)
- chore(myinfo): update occupations [`#8347`](https://github.com/opengovsg/FormSG/pull/8347)
- build: merge release v6.198.0 to develop [`#8351`](https://github.com/opengovsg/FormSG/pull/8351)
- build: release v6.198.0 [`#8350`](https://github.com/opengovsg/FormSG/pull/8350)
- chore: bump version to v6.199.0 [`a519782`](https://github.com/opengovsg/FormSG/commit/a519782119a13ff25cd29f38a7defc92a5938a76)

#### [v6.198.0](https://github.com/opengovsg/FormSG/compare/v6.197.0...v6.198.0)

> 29 April 2025

- build: merge release v6.197.0 to develop [`#8346`](https://github.com/opengovsg/FormSG/pull/8346)
- feat: set up stg-alt3 and introduce code changes enabling dual boot into both non-IaC and IaC env  [`#8329`](https://github.com/opengovsg/FormSG/pull/8329)
- chore(deps-dev): bump @types/spark-md5 from 3.0.2 to 3.0.5 [`#8348`](https://github.com/opengovsg/FormSG/pull/8348)
- build: release v6.197.0 [`#8343`](https://github.com/opengovsg/FormSG/pull/8343)
- chore: bump version to v6.198.0 [`66430ec`](https://github.com/opengovsg/FormSG/commit/66430ec7cffef4f2cd5122b234e7f823d44393d6)

#### [v6.197.0](https://github.com/opengovsg/FormSG/compare/v6.196.1...v6.197.0)

> 28 April 2025

- fix(i18n): replacement values [`#8344`](https://github.com/opengovsg/FormSG/pull/8344)
- fix: restore original behaviour for robots.txt [`#8338`](https://github.com/opengovsg/FormSG/pull/8338)
- fix(deps): bump type-fest from 4.40.0 to 4.40.1 in /shared [`#8341`](https://github.com/opengovsg/FormSG/pull/8341)
- build: merge release v6.196.1 to develop [`#8337`](https://github.com/opengovsg/FormSG/pull/8337)
- build: release v6.196.1 [`#8335`](https://github.com/opengovsg/FormSG/pull/8335)
- chore: remove user beta flag checking for mfbVision for GA release [`#8322`](https://github.com/opengovsg/FormSG/pull/8322)
- refactor(i18n): enforce locale enums [`#8307`](https://github.com/opengovsg/FormSG/pull/8307)
- fix(deps): bump zod from 3.24.2 to 3.24.3 [`#8331`](https://github.com/opengovsg/FormSG/pull/8331)
- build: Merge release v6.196.0 to develop [`#8330`](https://github.com/opengovsg/FormSG/pull/8330)
- feat(i18n): extract text from form validation rules [`#8311`](https://github.com/opengovsg/FormSG/pull/8311)
- fix(deps): bump zod from 3.24.2 to 3.24.3 in /shared [`#8319`](https://github.com/opengovsg/FormSG/pull/8319)
- feat(i18n): extract text from form validation rules [`#8310`](https://github.com/opengovsg/FormSG/pull/8310)
- chore: bump version to v6.197.0 [`c9fd028`](https://github.com/opengovsg/FormSG/commit/c9fd028ccc9453fca9a8b02d41078e7d97312016)
- feat(i18n): revert constants naming convention [`4a6189b`](https://github.com/opengovsg/FormSG/commit/4a6189be3aebad22a07dc84f45dc8d983849c3ae)

#### [v6.196.1](https://github.com/opengovsg/FormSG/compare/v6.196.0...v6.196.1)

> 24 April 2025

- fix: disallow clause to disallow all [`#8336`](https://github.com/opengovsg/FormSG/pull/8336)
- add googlebot/bingbot [`#8334`](https://github.com/opengovsg/FormSG/pull/8334)
- build: release v6.196.0 [`#8328`](https://github.com/opengovsg/FormSG/pull/8328)

#### [v6.196.0](https://github.com/opengovsg/FormSG/compare/v6.195.0...v6.196.0)

> 23 April 2025

- fix(payments): check and skip post payment action if event is duplicate [`#8326`](https://github.com/opengovsg/FormSG/pull/8326)
- chore: remove http-proxy-middleware [`#8325`](https://github.com/opengovsg/FormSG/pull/8325)
- build: merge release v6.195.0 to develop [`#8321`](https://github.com/opengovsg/FormSG/pull/8321)
- fix(deps): bump type-fest from 4.39.1 to 4.40.0 in /shared [`#8312`](https://github.com/opengovsg/FormSG/pull/8312)
- chore(deps-dev): bump vite from 5.4.17 to 5.4.18 in /frontend [`#8309`](https://github.com/opengovsg/FormSG/pull/8309)
- fix(deps): bump libphonenumber-js from 1.12.6 to 1.12.7 in /shared [`#8318`](https://github.com/opengovsg/FormSG/pull/8318)
- build: release v6.195.0 [`#8320`](https://github.com/opengovsg/FormSG/pull/8320)
- chore: bump version to v6.196.0 [`be3baa3`](https://github.com/opengovsg/FormSG/commit/be3baa3a75fba4462ed556ee88f4cb1b0124fc85)

#### [v6.195.0](https://github.com/opengovsg/FormSG/compare/v6.194.0...v6.195.0)

> 21 April 2025

- fix: remove use of explicit any and fix failing UI test [`#8316`](https://github.com/opengovsg/FormSG/pull/8316)
- fix: mrf prefills [`#8251`](https://github.com/opengovsg/FormSG/pull/8251)
- build: merge release v6.194.0 to develop [`#8298`](https://github.com/opengovsg/FormSG/pull/8298)
- chore(deps-dev): bump eslint-config-prettier from 9.1.0 to 10.1.2 in /shared [`#8304`](https://github.com/opengovsg/FormSG/pull/8304)
- fix: remove nested tests [`#8305`](https://github.com/opengovsg/FormSG/pull/8305)
- feat(mrf): mask key [`#8301`](https://github.com/opengovsg/FormSG/pull/8301)
- fix(deps): bump zod from 3.23.8 to 3.24.2 [`#8299`](https://github.com/opengovsg/FormSG/pull/8299)
- build: release v6.194.0 [`#8297`](https://github.com/opengovsg/FormSG/pull/8297)
- chore: bump version to v6.195.0 [`cda586f`](https://github.com/opengovsg/FormSG/commit/cda586f233ae9d2e921fb967b6b09f1aeecbda0c)

#### [v6.194.0](https://github.com/opengovsg/FormSG/compare/v6.193.0...v6.194.0)

> 7 April 2025

- build: merge release v6.193.0 to develop [`#8296`](https://github.com/opengovsg/FormSG/pull/8296)
- chore(deps-dev): bump vite from 5.4.16 to 5.4.17 in /frontend [`#8294`](https://github.com/opengovsg/FormSG/pull/8294)
- feat: version pin GitHub actions [`#8280`](https://github.com/opengovsg/FormSG/pull/8280)
- chore(deps-dev): bump auto-changelog from 2.4.0 to 2.5.0 [`#8293`](https://github.com/opengovsg/FormSG/pull/8293)
- fix: use forwardRef [`#8291`](https://github.com/opengovsg/FormSG/pull/8291)
- chore(deps-dev): bump eslint-plugin-prettier from 5.2.1 to 5.2.6 in /shared [`#8285`](https://github.com/opengovsg/FormSG/pull/8285)
- fix(deps): bump nan from 2.19.0 to 2.22.2 [`#8287`](https://github.com/opengovsg/FormSG/pull/8287)
- chore(deps-dev): bump ts-jest from 29.2.5 to 29.3.1 [`#8288`](https://github.com/opengovsg/FormSG/pull/8288)
- fix(deps): bump type-fest from 4.39.0 to 4.39.1 in /shared [`#8289`](https://github.com/opengovsg/FormSG/pull/8289)
- build: release v6.193.0 [`#8286`](https://github.com/opengovsg/FormSG/pull/8286)
- chore: bump version to v6.194.0 [`7eb388b`](https://github.com/opengovsg/FormSG/commit/7eb388b533365981e9de388c9abb4f0a35c187ff)

#### [v6.193.0](https://github.com/opengovsg/FormSG/compare/v6.192.0...v6.193.0)

> 3 April 2025

- feat: mfbv2.0-vision-prompt [`#8145`](https://github.com/opengovsg/FormSG/pull/8145)
- build: merge release v6.192.0 to develop [`#8281`](https://github.com/opengovsg/FormSG/pull/8281)
- build: release v6.192.0 [`#8279`](https://github.com/opengovsg/FormSG/pull/8279)
- chore: bump version to v6.193.0 [`8fcf81f`](https://github.com/opengovsg/FormSG/commit/8fcf81fe9ccb92da204ca075381edfed900d7979)

#### [v6.192.0](https://github.com/opengovsg/FormSG/compare/v6.191.0...v6.192.0)

> 2 April 2025

- feat: add todo comment for improvements [`#8278`](https://github.com/opengovsg/FormSG/pull/8278)
- feat: secret key file enhancements [`#8150`](https://github.com/opengovsg/FormSG/pull/8150)
- fix(deps): bump type-fest from 4.38.0 to 4.39.0 in /shared [`#8277`](https://github.com/opengovsg/FormSG/pull/8277)
- fix(deps): bump dotenv from 16.4.5 to 16.4.7 [`#8276`](https://github.com/opengovsg/FormSG/pull/8276)
- chore: remove ts-essentials package [`#8273`](https://github.com/opengovsg/FormSG/pull/8273)
- build: merge release v6.191.0 to develop [`#8271`](https://github.com/opengovsg/FormSG/pull/8271)
- fix(deps): bump type-fest from 4.33.0 to 4.38.0 in /shared [`#8244`](https://github.com/opengovsg/FormSG/pull/8244)
- fix: override default retry rate [`#8272`](https://github.com/opengovsg/FormSG/pull/8272)
- build: release v6.191.0 [`#8270`](https://github.com/opengovsg/FormSG/pull/8270)
- chore: bump version to v6.192.0 [`eceadd0`](https://github.com/opengovsg/FormSG/commit/eceadd081ebaf167527d2c530ed6a0222bd70dd6)

#### [v6.191.0](https://github.com/opengovsg/FormSG/compare/v6.190.2...v6.191.0)

> 1 April 2025

- chore: remove babel deps [`#8235`](https://github.com/opengovsg/FormSG/pull/8235)
- fix: virus scanner guardduty update for unsupported files to be ok [`#8269`](https://github.com/opengovsg/FormSG/pull/8269)
- fix: failing backend lint and tests [`#8260`](https://github.com/opengovsg/FormSG/pull/8260)
- fix(deps): bump winston-cloudwatch from 6.2.0 to 6.3.0 [`#8241`](https://github.com/opengovsg/FormSG/pull/8241)
- fix(deps): bump validator from 13.12.0 to 13.15.0 in /shared [`#8246`](https://github.com/opengovsg/FormSG/pull/8246)
- build(deps-dev): bump vite from 5.4.12 to 5.4.16 in /frontend [`#8267`](https://github.com/opengovsg/FormSG/pull/8267)
- build: merge release v6.190.2 to develop [`#8263`](https://github.com/opengovsg/FormSG/pull/8263)
- build: release v6.190.2 [`#8262`](https://github.com/opengovsg/FormSG/pull/8262)
- build: merge release v6.190.1 to develop [`#8257`](https://github.com/opengovsg/FormSG/pull/8257)
- chore: bump version to v6.191.0 [`d05adae`](https://github.com/opengovsg/FormSG/commit/d05adae013e2823e51774a404c0f885816723be7)

#### [v6.190.2](https://github.com/opengovsg/FormSG/compare/v6.190.1...v6.190.2)

> 28 March 2025

- fix: increase guarduty polling timeout to 40 [`#8261`](https://github.com/opengovsg/FormSG/pull/8261)
- build: release v6.190.1 [`#8259`](https://github.com/opengovsg/FormSG/pull/8259)
- chore: bump version to 6.190.2 [`cd21d1c`](https://github.com/opengovsg/FormSG/commit/cd21d1cb55d1fa261936381729f9f5ed14aecdf7)

#### [v6.190.1](https://github.com/opengovsg/FormSG/compare/v6.190.0...v6.190.1)

> 27 March 2025

- fix: s3 presigned guardduty to be sent regardless of toggle [`#8258`](https://github.com/opengovsg/FormSG/pull/8258)
- build: release v6.190.0 [`#8256`](https://github.com/opengovsg/FormSG/pull/8256)

#### [v6.190.0](https://github.com/opengovsg/FormSG/compare/v6.189.0...v6.190.0)

> 27 March 2025

- feat: guardduty switch [`#8254`](https://github.com/opengovsg/FormSG/pull/8254)
- fix: update clean bucket download and mrf flow of invoking guardduty lambda [`#8240`](https://github.com/opengovsg/FormSG/pull/8240)
- build: merge release v6.189.0 to develop [`#8239`](https://github.com/opengovsg/FormSG/pull/8239)
- build: release v6.189.0 [`#8238`](https://github.com/opengovsg/FormSG/pull/8238)
- chore: bump version to v6.190.0 [`cf117a0`](https://github.com/opengovsg/FormSG/commit/cf117a034069fbd87128f33e3830d02613ef3fcb)

#### [v6.189.0](https://github.com/opengovsg/FormSG/compare/v6.188.0...v6.189.0)

> 24 March 2025

- fix: add delete perms for guardduty lambda [`#8237`](https://github.com/opengovsg/FormSG/pull/8237)
- build: merge release v6.188.0 to develop [`#8236`](https://github.com/opengovsg/FormSG/pull/8236)
- build: release v6.188.0 [`#8225`](https://github.com/opengovsg/FormSG/pull/8225)
- fix(deps): bump @react-email/render from 1.0.2 to 1.0.5 [`#8221`](https://github.com/opengovsg/FormSG/pull/8221)
- feat: Update workspace and mode selector infobox [`#8219`](https://github.com/opengovsg/FormSG/pull/8219)
- fix: add emails when duplcating to encrypt forms [`#8228`](https://github.com/opengovsg/FormSG/pull/8228)
- chore: bump version to v6.189.0 [`93376ff`](https://github.com/opengovsg/FormSG/commit/93376ff18734cf331b509e8c57ff79f9aeee6370)

#### [v6.188.0](https://github.com/opengovsg/FormSG/compare/v6.187.0...v6.188.0)

> 20 March 2025

- fix: typo on eb envvar [`#8231`](https://github.com/opengovsg/FormSG/pull/8231)
- fix: eb script to use short name [`#8230`](https://github.com/opengovsg/FormSG/pull/8230)
- fix: eb name [`#8229`](https://github.com/opengovsg/FormSG/pull/8229)
- fix: update renamed envkey [`#8227`](https://github.com/opengovsg/FormSG/pull/8227)
- fix: await for all promises [`#8226`](https://github.com/opengovsg/FormSG/pull/8226)
- feat: virus scanning guardduty  [`#8193`](https://github.com/opengovsg/FormSG/pull/8193)
- feat: ssm keys iac style [`#8218`](https://github.com/opengovsg/FormSG/pull/8218)
- chore(otp): replace hardcoded app name [`#8223`](https://github.com/opengovsg/FormSG/pull/8223)
- fix: updated dockerfile node version and serverless guardduty [`#8217`](https://github.com/opengovsg/FormSG/pull/8217)
- fix(deps): bump axios from 1.8.2 to 1.8.3 [`#8222`](https://github.com/opengovsg/FormSG/pull/8222)
- build: merge release v6.187.0 to develop [`#8216`](https://github.com/opengovsg/FormSG/pull/8216)
- feat(i18n): extract text from landing page [`#8188`](https://github.com/opengovsg/FormSG/pull/8188)
- fix: upated codeql yml [`#8215`](https://github.com/opengovsg/FormSG/pull/8215)
- build: release v6.187.0 [`#8212`](https://github.com/opengovsg/FormSG/pull/8212)
- chore: bump version to v6.188.0 [`aae502b`](https://github.com/opengovsg/FormSG/commit/aae502b993fca41387f78b0c6a653f1840f8b8db)

#### [v6.187.0](https://github.com/opengovsg/FormSG/compare/v6.186.0...v6.187.0)

> 17 March 2025

- build: merge release v6.186.0 to develop [`#8211`](https://github.com/opengovsg/FormSG/pull/8211)
- fix: updated iam config in serverless guardduty [`#8209`](https://github.com/opengovsg/FormSG/pull/8209)
- build: release v6.186.0 [`#8208`](https://github.com/opengovsg/FormSG/pull/8208)
- chore: bump version to v6.187.0 [`1a940e3`](https://github.com/opengovsg/FormSG/commit/1a940e31f9199f841cb1d673d19afca17c020046)

#### [v6.186.0](https://github.com/opengovsg/FormSG/compare/v6.185.1...v6.186.0)

> 17 March 2025

- fix: update frontend dependencies [`#8203`](https://github.com/opengovsg/FormSG/pull/8203)
- fix: update dependencies [`#8202`](https://github.com/opengovsg/FormSG/pull/8202)
- build: merge release v6.185.1 to develop [`#8201`](https://github.com/opengovsg/FormSG/pull/8201)
- feat(i18n): extract text for workspace [`#8158`](https://github.com/opengovsg/FormSG/pull/8158)
- fix(deps): bump libphonenumber-js from 1.12.5 to 1.12.6 in /shared [`#8198`](https://github.com/opengovsg/FormSG/pull/8198)
- feat: deploy guardduty lambda infra [`#8176`](https://github.com/opengovsg/FormSG/pull/8176)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 8.19.1 to 8.26.1 [`#8192`](https://github.com/opengovsg/FormSG/pull/8192)
- test: add chromatic screen for email [`#8189`](https://github.com/opengovsg/FormSG/pull/8189)
- build: release v6.185.1 [`#8195`](https://github.com/opengovsg/FormSG/pull/8195)
- fix: e2e form testing [`#8143`](https://github.com/opengovsg/FormSG/pull/8143)
- feat: remove active and hover styles for send reminder button [`#8187`](https://github.com/opengovsg/FormSG/pull/8187)
- chore(deps-dev): bump prettier from 3.3.3 to 3.5.3 [`#8173`](https://github.com/opengovsg/FormSG/pull/8173)
- build(deps): bump axios from 1.7.7 to 1.8.2 in /frontend [`#8183`](https://github.com/opengovsg/FormSG/pull/8183)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.536.0 to 3.758.0 [`#8172`](https://github.com/opengovsg/FormSG/pull/8172)
- chore(deps-dev): bump @typescript-eslint/parser from 8.19.1 to 8.26.1 in /shared [`#8174`](https://github.com/opengovsg/FormSG/pull/8174)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 8.19.1 to 8.26.1 in /shared [`#8175`](https://github.com/opengovsg/FormSG/pull/8175)
- feat(i18n): add AdminNavBar, AppFooter, AppPublicHeader [`#8179`](https://github.com/opengovsg/FormSG/pull/8179)
- chore: bump version to v6.186.0 [`f61dd4a`](https://github.com/opengovsg/FormSG/commit/f61dd4afc9e039f2c259092cc87038a33b2663f6)

#### [v6.185.1](https://github.com/opengovsg/FormSG/compare/v6.185.0...v6.185.1)

> 13 March 2025

- fix: exclude formContext from dynamic validation of unit level number [`#8194`](https://github.com/opengovsg/FormSG/pull/8194)
- build: release v6.185.0 [`#8186`](https://github.com/opengovsg/FormSG/pull/8186)
- chore: bump version to v6.185.1 [`d868da5`](https://github.com/opengovsg/FormSG/commit/d868da551eafe2439756563ed535e76bf1d07349)

#### [v6.185.0](https://github.com/opengovsg/FormSG/compare/v6.184.0...v6.185.0)

> 12 March 2025

- build: merge release v6.184.0 to develop [`#8185`](https://github.com/opengovsg/FormSG/pull/8185)
- fix: added attachments to approval workflow end email [`#8180`](https://github.com/opengovsg/FormSG/pull/8180)
- build: release v6.184.0 [`#8178`](https://github.com/opengovsg/FormSG/pull/8178)
- chore: bump version to v6.185.0 [`f9693bc`](https://github.com/opengovsg/FormSG/commit/f9693bcbedb93de1de655a8523e6b6b1e75b699e)

#### [v6.184.0](https://github.com/opengovsg/FormSG/compare/v6.183.0...v6.184.0)

> 11 March 2025

- build: merge release v6.183.0 to develop [`#8177`](https://github.com/opengovsg/FormSG/pull/8177)
- feat: mrf dashboard send reminders  [`#8134`](https://github.com/opengovsg/FormSG/pull/8134)
- fix(deps): bump axios from 1.7.7 to 1.8.2 [`#8166`](https://github.com/opengovsg/FormSG/pull/8166)
- fix(deps): bump dompurify and maildev [`#8113`](https://github.com/opengovsg/FormSG/pull/8113)
- fix(deps): bump uuid from 10.0.0 to 11.1.0 [`#8125`](https://github.com/opengovsg/FormSG/pull/8125)
- build: release v6.183.0 [`#8165`](https://github.com/opengovsg/FormSG/pull/8165)
- chore: bump version to v6.184.0 [`cba22a3`](https://github.com/opengovsg/FormSG/commit/cba22a3f2fff9b2e1c2632376e595c56e889844b)

#### [v6.183.0](https://github.com/opengovsg/FormSG/compare/v6.182.1...v6.183.0)

> 10 March 2025

- build: merge release v6.182.0 to develop [`#8159`](https://github.com/opengovsg/FormSG/pull/8159)
- build: release v6.182.1 [`#8163`](https://github.com/opengovsg/FormSG/pull/8163)
- fix: downgrade from server error to client error [`#8160`](https://github.com/opengovsg/FormSG/pull/8160)
- fix: add trimming of input value [`#8157`](https://github.com/opengovsg/FormSG/pull/8157)
- chore: bump version to v6.183.0 [`20c05f0`](https://github.com/opengovsg/FormSG/commit/20c05f04870b38604cd935cde3014773736e2bba)

#### [v6.182.1](https://github.com/opengovsg/FormSG/compare/v6.182.0...v6.182.1)

> 7 March 2025

- chore: update email OTP template [`#8162`](https://github.com/opengovsg/FormSG/pull/8162)
- build: release v6.182.0 [`#8156`](https://github.com/opengovsg/FormSG/pull/8156)
- chore: bump version to 6.182.1 [`ad40c61`](https://github.com/opengovsg/FormSG/commit/ad40c6171b76f731c79bb22fa1c693c0e7310d48)

#### [v6.182.0](https://github.com/opengovsg/FormSG/compare/v6.181.0...v6.182.0)

> 6 March 2025

- feat(i18n): add some workflow, multi-lang locales [`#8146`](https://github.com/opengovsg/FormSG/pull/8146)
- feat: add admin email as a reply-to [`#8142`](https://github.com/opengovsg/FormSG/pull/8142)
- fix(deps): bump libphonenumber-js from 1.11.20 to 1.12.5 in /shared [`#8155`](https://github.com/opengovsg/FormSG/pull/8155)
- fix: disable e2e email tests [`#8144`](https://github.com/opengovsg/FormSG/pull/8144)
- build: merge release v6.181.0 to develop [`#8139`](https://github.com/opengovsg/FormSG/pull/8139)
- build: release v6.181.0 [`#8138`](https://github.com/opengovsg/FormSG/pull/8138)
- chore: bump version to v6.182.0 [`63e0c8f`](https://github.com/opengovsg/FormSG/commit/63e0c8fee3dd930c6f8774a8dd0178b1c9849942)

#### [v6.181.0](https://github.com/opengovsg/FormSG/compare/v6.180.0...v6.181.0)

> 27 February 2025

- feat(email-mode): hide email mode [`#8128`](https://github.com/opengovsg/FormSG/pull/8128)
- feat(mrf): respondent rating [`#8133`](https://github.com/opengovsg/FormSG/pull/8133)
- fix: pending step should refer to n+1 [`#8137`](https://github.com/opengovsg/FormSG/pull/8137)
- build: merge release v6.180 to develop [`#8132`](https://github.com/opengovsg/FormSG/pull/8132)
- build: release v6.180.0 [`#8131`](https://github.com/opengovsg/FormSG/pull/8131)
- chore: bump version to v6.181.0 [`bb77b25`](https://github.com/opengovsg/FormSG/commit/bb77b25db939771992b199c82bb2f6550e050902)

#### [v6.180.0](https://github.com/opengovsg/FormSG/compare/v6.179.0...v6.180.0)

> 25 February 2025

- feat: mrf attachment support in confirmation email  [`#8122`](https://github.com/opengovsg/FormSG/pull/8122)
- feat: move banner to growthbook [`#8065`](https://github.com/opengovsg/FormSG/pull/8065)
- fix: return ExpectedResponseNotFoundError as 4xx [`#8126`](https://github.com/opengovsg/FormSG/pull/8126)
- chore: deps update on /frontend [`#8099`](https://github.com/opengovsg/FormSG/pull/8099)
- fix: add z-index [`#8097`](https://github.com/opengovsg/FormSG/pull/8097)
- chore: update actions/cache to v4 [`#8124`](https://github.com/opengovsg/FormSG/pull/8124)
- build: merge release v6.179.0 to develop [`#8123`](https://github.com/opengovsg/FormSG/pull/8123)
- build: release v6.179.0 [`#8120`](https://github.com/opengovsg/FormSG/pull/8120)
- build: merge release v6.178.2 to develop [`#8119`](https://github.com/opengovsg/FormSG/pull/8119)
- feat: mrf hawkeye additional changes [`#8115`](https://github.com/opengovsg/FormSG/pull/8115)
- fix: add precomposed apple icon to avoid 404 reports [`#8108`](https://github.com/opengovsg/FormSG/pull/8108)
- fix(deps): bump libphonenumber-js from 1.11.19 to 1.11.20 in /shared [`#8112`](https://github.com/opengovsg/FormSG/pull/8112)
- build: merge release v6.178.2 to develop [`#8111`](https://github.com/opengovsg/FormSG/pull/8111)
- build: release v6.178.2 [`#8110`](https://github.com/opengovsg/FormSG/pull/8110)
- fix: also match amount paid [`#8109`](https://github.com/opengovsg/FormSG/pull/8109)
- chore: bump version to v6.179.0 [`1247426`](https://github.com/opengovsg/FormSG/commit/1247426080ba2254a33c8efb3deb51c6cd9f7e9e)
- chore: bump version to v6.178.2 [`618bdff`](https://github.com/opengovsg/FormSG/commit/618bdffa52a73fca82c53283ee7868390af42c91)
- chore: bump version to v6.180.0 [`13b3fc4`](https://github.com/opengovsg/FormSG/commit/13b3fc4c696810eb1c58a54edf4d583894022b52)

#### [v6.179.0](https://github.com/opengovsg/FormSG/compare/v6.178.2...v6.179.0)

> 13 February 2025

- fix: hawkeye v1.0 pending response at missing bug [`#8106`](https://github.com/opengovsg/FormSG/pull/8106)
- chore: remove coverage restriction, inspect through datadog instead [`#8100`](https://github.com/opengovsg/FormSG/pull/8100)
- feat: address field [`#7966`](https://github.com/opengovsg/FormSG/pull/7966)
- feat(mrf-admin-view): hawkeye v1.0 [`#7965`](https://github.com/opengovsg/FormSG/pull/7965)
- fix(deps): bump zod from 3.24.1 to 3.24.2 in /shared [`#8101`](https://github.com/opengovsg/FormSG/pull/8101)
- fix: failing test for new joi validation [`#8098`](https://github.com/opengovsg/FormSG/pull/8098)
- build: release v6.178.1 to develop [`#8096`](https://github.com/opengovsg/FormSG/pull/8096)
- build: merge release v6.178.0 to develop [`#8093`](https://github.com/opengovsg/FormSG/pull/8093)
- chore: bump version to v6.179.0 [`9ace3f2`](https://github.com/opengovsg/FormSG/commit/9ace3f23a41f089356ba43013a71d5e996748777)

#### [v6.178.2](https://github.com/opengovsg/FormSG/compare/v6.178.1...v6.178.2)

> 14 February 2025

- fix: also match amount paid [`#8109`](https://github.com/opengovsg/FormSG/pull/8109)
- build: release v6.178.1 [`#8095`](https://github.com/opengovsg/FormSG/pull/8095)
- chore: bump version to v6.178.2 [`618bdff`](https://github.com/opengovsg/FormSG/commit/618bdffa52a73fca82c53283ee7868390af42c91)

#### [v6.178.1](https://github.com/opengovsg/FormSG/compare/v6.178.0...v6.178.1)

> 12 February 2025

- fix: joi validation to allow emails for duplicating forms [`#8094`](https://github.com/opengovsg/FormSG/pull/8094)
- build: release v6.178.0 [`#8092`](https://github.com/opengovsg/FormSG/pull/8092)
- chore: bump version to v6.178.1 [`21fb8de`](https://github.com/opengovsg/FormSG/commit/21fb8ded16b1a5941fd4d2fa29597ec3b8bc497d)

#### [v6.178.0](https://github.com/opengovsg/FormSG/compare/v6.177.0...v6.178.0)

> 12 February 2025

- feat: mfb v1.1 accept-deny re-prompt [`#7959`](https://github.com/opengovsg/FormSG/pull/7959)
- fix: url redirect passing in url into description bug [`#8090`](https://github.com/opengovsg/FormSG/pull/8090)
- feat: add json collation data to emails [`#8072`](https://github.com/opengovsg/FormSG/pull/8072)
- feat: Add the email input box for encrypt form modal [`#8071`](https://github.com/opengovsg/FormSG/pull/8071)
- chore: bump ts-eslint to 8.19.1 [`#8045`](https://github.com/opengovsg/FormSG/pull/8045)
- chore: rename example envvars [`#8084`](https://github.com/opengovsg/FormSG/pull/8084)
- chore: add codeowners [`#8085`](https://github.com/opengovsg/FormSG/pull/8085)
- build(deps-dev): bump vitest from 1.5.2 to 1.6.1 in /frontend [`#8083`](https://github.com/opengovsg/FormSG/pull/8083)
- build(deps-dev): bump vite from 5.4.6 to 5.4.12 in /frontend [`#8066`](https://github.com/opengovsg/FormSG/pull/8066)
- fix(deps): bump libphonenumber-js from 1.11.18 to 1.11.19 in /shared [`#8080`](https://github.com/opengovsg/FormSG/pull/8080)
- fix: Table description to render markdown [`#7574`](https://github.com/opengovsg/FormSG/pull/7574)
- chore(deps-dev): bump @types/lodash from 4.17.13 to 4.17.15 in /shared [`#8078`](https://github.com/opengovsg/FormSG/pull/8078)
- build: merge release v6.177.0 to develop [`#8075`](https://github.com/opengovsg/FormSG/pull/8075)
- build: release v6.177.0 [`#8074`](https://github.com/opengovsg/FormSG/pull/8074)
- chore: bump version to v6.178.0 [`a691867`](https://github.com/opengovsg/FormSG/commit/a691867dc47c641cfbefe5242665f1798ab823fe)

#### [v6.177.0](https://github.com/opengovsg/FormSG/compare/v6.176.0...v6.177.0)

> 27 January 2025

- feat: Attachment support in email responses for storage mode forms [`#8053`](https://github.com/opengovsg/FormSG/pull/8053)
- fix(deps): bump type-fest from 4.32.0 to 4.33.0 in /shared [`#8063`](https://github.com/opengovsg/FormSG/pull/8063)
- fix(deps): bump mongoose from 6.13.5 to 6.13.8 [`#8060`](https://github.com/opengovsg/FormSG/pull/8060)
- build: merge release v6.176.0 to develop [`#8070`](https://github.com/opengovsg/FormSG/pull/8070)
- feat: cond routingv1.1 [`#8031`](https://github.com/opengovsg/FormSG/pull/8031)
- * feat: add retry for clamav init (#8067) [`#8068`](https://github.com/opengovsg/FormSG/pull/8068)
- chore: bump version to v6.177.0 [`fc5ca76`](https://github.com/opengovsg/FormSG/commit/fc5ca7690204b4a92830ecbe5f1a7bc6fce477ac)

#### [v6.176.0](https://github.com/opengovsg/FormSG/compare/v6.175.0...v6.176.0)

> 23 January 2025

- chore: update virus-scanner node version [`#8069`](https://github.com/opengovsg/FormSG/pull/8069)
- feat: add retry for clamav init [`#8067`](https://github.com/opengovsg/FormSG/pull/8067)
- build: merge release v6.175.0 to develop [`#8064`](https://github.com/opengovsg/FormSG/pull/8064)
- build: release v6.175.0 [`#8055`](https://github.com/opengovsg/FormSG/pull/8055)
- chore: bump version to v6.176.0 [`f36ffcf`](https://github.com/opengovsg/FormSG/commit/f36ffcf2476876ff85b9a14396089fa2b554197c)

#### [v6.175.0](https://github.com/opengovsg/FormSG/compare/v6.174.0...v6.175.0)

> 20 January 2025

- feat: speed up encryption and decryption with precomputation [`#8052`](https://github.com/opengovsg/FormSG/pull/8052)
- fix(deps): bump libphonenumber-js from 1.11.17 to 1.11.18 in /shared [`#8057`](https://github.com/opengovsg/FormSG/pull/8057)
- fix: paragraph markdown styling error [`#8051`](https://github.com/opengovsg/FormSG/pull/8051)
- build: merge release v6.174.0 to develop [`#8050`](https://github.com/opengovsg/FormSG/pull/8050)
- * fix(deps): bump libphonenumber-js from 1.11.16 to 1.11.17 in /shared (#8021) [`#8039`](https://github.com/opengovsg/FormSG/pull/8039)
- fix(deps): bump zod from 3.23.8 to 3.24.1 in /shared [`#7996`](https://github.com/opengovsg/FormSG/pull/7996)
- fix(deps): bump type-fest from 4.30.2 to 4.32.0 in /shared [`#8037`](https://github.com/opengovsg/FormSG/pull/8037)
- chore: bump version to v6.175.0 [`d31bb97`](https://github.com/opengovsg/FormSG/commit/d31bb9717625d365d6798a51d8235b5acdab706c)

#### [v6.174.0](https://github.com/opengovsg/FormSG/compare/v6.173.1...v6.174.0)

> 13 January 2025

- fix: set limit to 250kb for whitelist [`#8043`](https://github.com/opengovsg/FormSG/pull/8043)
- build: merge release v6.173.1 to develop [`#8044`](https://github.com/opengovsg/FormSG/pull/8044)
- build: release v6.173.1 [`#8042`](https://github.com/opengovsg/FormSG/pull/8042)
- fix: only show fixed translations for supported forms [`#8038`](https://github.com/opengovsg/FormSG/pull/8038)
- feat(iframe): add frame messaging for paysg [`#7979`](https://github.com/opengovsg/FormSG/pull/7979)
- chore: mongoose, nanoid packages update [`#8000`](https://github.com/opengovsg/FormSG/pull/8000)
- build: merge release v6.173.0 to develop [`#8034`](https://github.com/opengovsg/FormSG/pull/8034)
- fix(deps): bump libphonenumber-js from 1.11.16 to 1.11.17 in /shared [`#8021`](https://github.com/opengovsg/FormSG/pull/8021)
- chore: bump version to v6.174.0 [`d3ee082`](https://github.com/opengovsg/FormSG/commit/d3ee082079a5a658aefb3821eb608b8497985bc5)

#### [v6.173.1](https://github.com/opengovsg/FormSG/compare/v6.173.0...v6.173.1)

> 13 January 2025

- fix: remove multer [`#8041`](https://github.com/opengovsg/FormSG/pull/8041)
- * fix(deps): bump fp-ts from 2.16.8 to 2.16.9 (#8017) [`#8027`](https://github.com/opengovsg/FormSG/pull/8027)
- chore: bump version to v6.173.1 [`70fd33a`](https://github.com/opengovsg/FormSG/commit/70fd33aa01b398f98f2b2dfee6880cd043889cc1)

#### [v6.173.0](https://github.com/opengovsg/FormSG/compare/v6.172.0...v6.173.0)

> 7 January 2025

- fix: update mongodb binary version to 6 [`#8032`](https://github.com/opengovsg/FormSG/pull/8032)
- feat: multi lang feature [`#8022`](https://github.com/opengovsg/FormSG/pull/8022)
- fix(deps): bump fp-ts from 2.16.8 to 2.16.9 [`#8017`](https://github.com/opengovsg/FormSG/pull/8017)
- build: merge release v6.172.0 to develop [`#8016`](https://github.com/opengovsg/FormSG/pull/8016)
- build: release v6.172.0 [`#8015`](https://github.com/opengovsg/FormSG/pull/8015)
- chore: bump version to v6.173.0 [`54e544d`](https://github.com/opengovsg/FormSG/commit/54e544d9835af07fbcd2b0218ed522c26b18fa5e)

#### [v6.172.0](https://github.com/opengovsg/FormSG/compare/v6.171.0...v6.172.0)

> 23 December 2024

- fix(deps): bump next and react-email [`#8012`](https://github.com/opengovsg/FormSG/pull/8012)
- fix(deps): bump type-fest from 4.26.1 to 4.30.2 in /shared [`#8009`](https://github.com/opengovsg/FormSG/pull/8009)
- build(deps): bump next and react-email in /react-email-preview [`#8011`](https://github.com/opengovsg/FormSG/pull/8011)
- fix(workflow): set approval toggle header size to h4 [`#8010`](https://github.com/opengovsg/FormSG/pull/8010)
- build: merge release v6.171.0 to develop  [`#8006`](https://github.com/opengovsg/FormSG/pull/8006)
- build: release v6.171.0 [`#8003`](https://github.com/opengovsg/FormSG/pull/8003)
- chore: bump version to v6.172.0 [`84600fa`](https://github.com/opengovsg/FormSG/commit/84600faa9303791a3b438928adb5c357e32c5236)

#### [v6.171.0](https://github.com/opengovsg/FormSG/compare/v6.170.0...v6.171.0)

> 17 December 2024

- feat(myinfo-children): enable myinfo child on storage admin create page [`#7988`](https://github.com/opengovsg/FormSG/pull/7988)
- build: merge release v6.170.0 to develop [`#8001`](https://github.com/opengovsg/FormSG/pull/8001)
- build: release v6.170.0 [`#7998`](https://github.com/opengovsg/FormSG/pull/7998)
- chore: bump version to v6.171.0 [`089a155`](https://github.com/opengovsg/FormSG/commit/089a155a51691f98f7c06ff218da3a263d22086c)

#### [v6.170.0](https://github.com/opengovsg/FormSG/compare/v6.169.1...v6.170.0)

> 16 December 2024

- fix(sgid): add guard clause to ensure field is present before formatting [`#7997`](https://github.com/opengovsg/FormSG/pull/7997)
- fix(deps): bump aws-sdk from 2.1691.0 to 2.1692.0 [`#7951`](https://github.com/opengovsg/FormSG/pull/7951)
- fix(deps): bump libphonenumber-js from 1.11.15 to 1.11.16 in /shared [`#7974`](https://github.com/opengovsg/FormSG/pull/7974)
- chore(deps-dev): bump eslint-plugin-playwright from 1.6.1 to 2.1.0 [`#7953`](https://github.com/opengovsg/FormSG/pull/7953)
- feat(i18n): extract general,notifs,webhooks settings [`#7955`](https://github.com/opengovsg/FormSG/pull/7955)
- build: merge release 6.169.0 to develop [`#7987`](https://github.com/opengovsg/FormSG/pull/7987)
- fix(i18n): replace title,desc missed earlier [`#7940`](https://github.com/opengovsg/FormSG/pull/7940)
- feat(i18n): replace hardcoded text in FeedbackBlock for i18n [`#7941`](https://github.com/opengovsg/FormSG/pull/7941)
- chore: bump version to v6.170.0 [`91bdef3`](https://github.com/opengovsg/FormSG/commit/91bdef34cd54b347c6ea9a1526b8811e8a6d2c1c)

#### [v6.169.1](https://github.com/opengovsg/FormSG/compare/v6.169.0...v6.169.1)

> 13 December 2024

- feat: add formurl to otp email [`#7993`](https://github.com/opengovsg/FormSG/pull/7993)
- build: release v6.169.0 [`#7986`](https://github.com/opengovsg/FormSG/pull/7986)

#### [v6.169.0](https://github.com/opengovsg/FormSG/compare/v6.168.0...v6.169.0)

> 11 December 2024

- feat: move to react email, update copy [`#7985`](https://github.com/opengovsg/FormSG/pull/7985)
- feat: add logs for uploads to s3 [`#7975`](https://github.com/opengovsg/FormSG/pull/7975)
- build: merge release v6.168.0 to develop [`#7973`](https://github.com/opengovsg/FormSG/pull/7973)
- build: release v6.168.0 [`#7971`](https://github.com/opengovsg/FormSG/pull/7971)
- chore: bump version to v6.169.0 [`ae74833`](https://github.com/opengovsg/FormSG/commit/ae74833bf1ac3910cbc14ec9cdca5197d15e3ae7)

#### [v6.168.0](https://github.com/opengovsg/FormSG/compare/v6.167.0...v6.168.0)

> 3 December 2024

- fix: search fields drag and drop mismatch [`#7972`](https://github.com/opengovsg/FormSG/pull/7972)
- build: merge release v6.167.0 to develop [`#7964`](https://github.com/opengovsg/FormSG/pull/7964)
- feat: implement field search functionality  [`#7958`](https://github.com/opengovsg/FormSG/pull/7958)
- feat(mrf be validation): enable mrf response validation hard block [`#7963`](https://github.com/opengovsg/FormSG/pull/7963)
- build: release v6.167.0 [`#7962`](https://github.com/opengovsg/FormSG/pull/7962)
- chore: bump version to v6.168.0 [`49b9755`](https://github.com/opengovsg/FormSG/commit/49b9755b0312c66badef4f2a037c7fe35588a9a9)

#### [v6.167.0](https://github.com/opengovsg/FormSG/compare/v6.166.1...v6.167.0)

> 2 December 2024

- build: merge release v6.166.1 to develop [`#7961`](https://github.com/opengovsg/FormSG/pull/7961)
- feat(twilio): remove twilio be [`#7870`](https://github.com/opengovsg/FormSG/pull/7870)
- feat: update form create modal response options [`#7957`](https://github.com/opengovsg/FormSG/pull/7957)
- chore: include latest features in whats new page [`#7956`](https://github.com/opengovsg/FormSG/pull/7956)
- build: release v6.166.1 [`#7950`](https://github.com/opengovsg/FormSG/pull/7950)
- chore: bump version to v6.167.0 [`9f97c52`](https://github.com/opengovsg/FormSG/commit/9f97c52fa05aa990beb143139ef36b027e0b3874)

#### [v6.166.1](https://github.com/opengovsg/FormSG/compare/v6.166.0...v6.166.1)

> 27 November 2024

- fix: trim previous text responses [`#7949`](https://github.com/opengovsg/FormSG/pull/7949)
- build: release v6.166.0 [`#7945`](https://github.com/opengovsg/FormSG/pull/7945)
- chore: bump version to v6.166.1 [`844ee29`](https://github.com/opengovsg/FormSG/commit/844ee2912b45fd0d7dc3fedaab7b53adfa1375d8)

#### [v6.166.0](https://github.com/opengovsg/FormSG/compare/v6.165.0...v6.166.0)

> 26 November 2024

- feat(mrf): conditional routing  [`#7804`](https://github.com/opengovsg/FormSG/pull/7804)
- fix: trim text input before sending to backend [`#7937`](https://github.com/opengovsg/FormSG/pull/7937)
- test(story): add chromatic story to ensure thankyou page renders [`#7264`](https://github.com/opengovsg/FormSG/pull/7264)
- chore: remove unused deps [`#7906`](https://github.com/opengovsg/FormSG/pull/7906)
- feat(i18n): extract text from admin-form prompts [`#7931`](https://github.com/opengovsg/FormSG/pull/7931)
- fix(deps): bump libphonenumber-js from 1.11.14 to 1.11.15 in /shared [`#7936`](https://github.com/opengovsg/FormSG/pull/7936)
- chore(deps-dev): bump @playwright/test from 1.45.1 to 1.49.0 [`#7923`](https://github.com/opengovsg/FormSG/pull/7923)
- chore(FE): cleanup date check on sex field [`#7922`](https://github.com/opengovsg/FormSG/pull/7922)
- chore(FE): use consistent vite port for dev with README [`#7930`](https://github.com/opengovsg/FormSG/pull/7930)
- feat(i18n): move workspace relative date format [`#7929`](https://github.com/opengovsg/FormSG/pull/7929)
- build: release v6.165.0 [`#7928`](https://github.com/opengovsg/FormSG/pull/7928)
- build: release v6.165.0 [`#7927`](https://github.com/opengovsg/FormSG/pull/7927)
- feat(i18n): extract text for form metadata [`#7926`](https://github.com/opengovsg/FormSG/pull/7926)
- chore: bump version to v6.166.0 [`c51e807`](https://github.com/opengovsg/FormSG/commit/c51e8074cce5ca0d5ac3ae4904e1c48ee94f5ec0)

#### [v6.165.0](https://github.com/opengovsg/FormSG/compare/v6.164.0...v6.165.0)

> 20 November 2024

- chore(approvals-ga): remove beta flag for MRF email notifications and approvals [`#7920`](https://github.com/opengovsg/FormSG/pull/7920)
- chore(deps-dev): bump @typescript-eslint/parser from 8.14.0 to 8.15.0 in /shared [`#7911`](https://github.com/opengovsg/FormSG/pull/7911)
- fix(deps): bump @aws-sdk/client-lambda from 3.654.0 to 3.693.0 [`#7910`](https://github.com/opengovsg/FormSG/pull/7910)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 8.14.0 to 8.15.0 in /shared [`#7912`](https://github.com/opengovsg/FormSG/pull/7912)
- build: merge release v6.164.0 to develop [`#7921`](https://github.com/opengovsg/FormSG/pull/7921)
- build: release v6.164.0 [`#7919`](https://github.com/opengovsg/FormSG/pull/7919)
- chore: bump version to v6.165.0 [`7984ee9`](https://github.com/opengovsg/FormSG/commit/7984ee906d7c6eef156a15569694f9c6784f9e8a)

#### [v6.164.0](https://github.com/opengovsg/FormSG/compare/v6.163.0...v6.164.0)

> 19 November 2024

- feat(approvals-ga): p1 changes   [`#7918`](https://github.com/opengovsg/FormSG/pull/7918)
- build: merge release v6.163.0 to develop [`#7916`](https://github.com/opengovsg/FormSG/pull/7916)
- fix: fixed cursor appearance for inactive logic block [`#7917`](https://github.com/opengovsg/FormSG/pull/7917)
- build: release v6.163.0 [`#7914`](https://github.com/opengovsg/FormSG/pull/7914)
- chore: bump version to v6.164.0 [`9cf94dc`](https://github.com/opengovsg/FormSG/commit/9cf94dc221b374648a41d6e291ac8e1190484c72)

#### [v6.163.0](https://github.com/opengovsg/FormSG/compare/v6.162.0...v6.163.0)

> 19 November 2024

- chore: update package-lock [`#7907`](https://github.com/opengovsg/FormSG/pull/7907)
- fix(deps): bump nodemailer and @types/nodemailer [`#7891`](https://github.com/opengovsg/FormSG/pull/7891)
- chore(deps-dev): bump lint-staged from 15.2.7 to 15.2.10 [`#7899`](https://github.com/opengovsg/FormSG/pull/7899)
- feat: switch delete to edit button on logic page [`#7887`](https://github.com/opengovsg/FormSG/pull/7887)
- fix: replace Question with Field Name for relevant fields in FieldBuilder [`#7901`](https://github.com/opengovsg/FormSG/pull/7901)
- fix(mrf be val): skip validation for unchanged mrf responses [`#7894`](https://github.com/opengovsg/FormSG/pull/7894)
- feat(mrf-approvals): improve copy for approvals [`#7902`](https://github.com/opengovsg/FormSG/pull/7902)
- feat: unify email notification for response copy for storage and email modes   [`#7903`](https://github.com/opengovsg/FormSG/pull/7903)
- build: merge release v6.162.0 to develop [`#7904`](https://github.com/opengovsg/FormSG/pull/7904)
- build: release v6.162.0 [`#7897`](https://github.com/opengovsg/FormSG/pull/7897)
- chore: bump version to v6.163.0 [`7fa5e57`](https://github.com/opengovsg/FormSG/commit/7fa5e57727d21b2e99bab86200493b6e4e585215)

#### [v6.162.0](https://github.com/opengovsg/FormSG/compare/v6.161.0...v6.162.0)

> 17 November 2024

- fix(deps): bump express-rate-limit from 7.4.0 to 7.4.1 [`#7892`](https://github.com/opengovsg/FormSG/pull/7892)
- chore: remove jest-axios-mock, jest-localstorage-mock [`#7893`](https://github.com/opengovsg/FormSG/pull/7893)
- fix(mail): failure to render mail [`#7890`](https://github.com/opengovsg/FormSG/pull/7890)
- fix: replace trash icon in MRF steps [`#7885`](https://github.com/opengovsg/FormSG/pull/7885)
- chore: update react-email deps [`#7840`](https://github.com/opengovsg/FormSG/pull/7840)
- build: merge release v6.161 to develop [`#7886`](https://github.com/opengovsg/FormSG/pull/7886)
- feat(twilio): remove twilio from fe [`#7869`](https://github.com/opengovsg/FormSG/pull/7869)
- chore(deps): bump webpack from 5.91.0 to 5.96.1 in /react-email-preview [`#7835`](https://github.com/opengovsg/FormSG/pull/7835)
- feat: upgrade to use v4 of artifacts action [`#7881`](https://github.com/opengovsg/FormSG/pull/7881)
- feat: remove openssl flag on deployment and build [`#7882`](https://github.com/opengovsg/FormSG/pull/7882)
- build: release v6.161.0 [`#7884`](https://github.com/opengovsg/FormSG/pull/7884)
- chore: bump version to v6.162.0 [`c1b4ecf`](https://github.com/opengovsg/FormSG/commit/c1b4ecf2c9840c5be8af44e791145bb43b1447d0)
- update trash icon to pencil icon, remove delete functionality in InactiveStepBlock [`ae4db1d`](https://github.com/opengovsg/FormSG/commit/ae4db1d772781b6733deba75eae8442bcd4e33df)
- removed edit function on entire step box [`7394d00`](https://github.com/opengovsg/FormSG/commit/7394d007a3fa8a92bbf8f2e04f584b57351a35ab)

#### [v6.161.0](https://github.com/opengovsg/FormSG/compare/v6.160.0...v6.161.0)

> 13 November 2024

- build: merge release v6.160.0 to develop [`#7880`](https://github.com/opengovsg/FormSG/pull/7880)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 8.12.2 to 8.14.0 in /shared [`#7877`](https://github.com/opengovsg/FormSG/pull/7877)
- fix: mrf be validation isSignatureTimeValid false positive [`#7878`](https://github.com/opengovsg/FormSG/pull/7878)
- build: release v6.160.0 [`#7873`](https://github.com/opengovsg/FormSG/pull/7873)
- chore: bump version to v6.161.0 [`7097551`](https://github.com/opengovsg/FormSG/commit/70975519829e332519a708b6e49df56dc2885452)

#### [v6.160.0](https://github.com/opengovsg/FormSG/compare/v6.159.0...v6.160.0)

> 11 November 2024

- fix: add validation for myinfo child name field  [`#7875`](https://github.com/opengovsg/FormSG/pull/7875)
- fix: drawer date picker invalid selection bug [`#7866`](https://github.com/opengovsg/FormSG/pull/7866)
- fix: add validation rules to controller [`#7874`](https://github.com/opengovsg/FormSG/pull/7874)
- fix: make children body input components controlled from the start [`#7871`](https://github.com/opengovsg/FormSG/pull/7871)
- fix(deps): bump libphonenumber-js from 1.11.13 to 1.11.14 in /shared [`#7872`](https://github.com/opengovsg/FormSG/pull/7872)
- feat(i18n): add en-sg locale for AddRowFooter [`#7867`](https://github.com/opengovsg/FormSG/pull/7867)
- build: merge release v6.159.0 to develop [`#7868`](https://github.com/opengovsg/FormSG/pull/7868)
- fix(deps): bump libphonenumber-js from 1.11.12 to 1.11.13 in /shared [`#7858`](https://github.com/opengovsg/FormSG/pull/7858)
- build: release v6.159.0 [`#7865`](https://github.com/opengovsg/FormSG/pull/7865)
- chore: bump version to v6.160.0 [`e5116ba`](https://github.com/opengovsg/FormSG/commit/e5116ba145616f0398beb534186b5d8c28aeaf9c)

#### [v6.159.0](https://github.com/opengovsg/FormSG/compare/v6.158.2...v6.159.0)

> 7 November 2024

- chore: log email on error [`#7863`](https://github.com/opengovsg/FormSG/pull/7863)
- build: merge release v6.158.2 to develop [`#7864`](https://github.com/opengovsg/FormSG/pull/7864)
- fix: date utc and typing issues [`#7862`](https://github.com/opengovsg/FormSG/pull/7862)
- build: release v6.158.2 [`#7860`](https://github.com/opengovsg/FormSG/pull/7860)
- build: merge release v6.158.1 to develop [`#7852`](https://github.com/opengovsg/FormSG/pull/7852)
- fix: handle string response in DTO for date validation object [`#7850`](https://github.com/opengovsg/FormSG/pull/7850)
- fix: add missed v3 to log [`#7851`](https://github.com/opengovsg/FormSG/pull/7851)
- fix(deps): bump openai from 4.63.0 to 4.70.3 [`#7841`](https://github.com/opengovsg/FormSG/pull/7841)
- chore: bump version to v6.159.0 [`02fbd76`](https://github.com/opengovsg/FormSG/commit/02fbd7657959198faef6bc40a11973bc80d19cbb)

#### [v6.158.2](https://github.com/opengovsg/FormSG/compare/v6.158.1...v6.158.2)

> 7 November 2024

- chore(typing): date  [`#7861`](https://github.com/opengovsg/FormSG/pull/7861)
- fix(calendar): incorrect date conversion [`#7859`](https://github.com/opengovsg/FormSG/pull/7859)
- fix: use settimeout instead of debounce [`#7856`](https://github.com/opengovsg/FormSG/pull/7856)
- fix: add debounce to break infinite call loop (#7848) [`#7849`](https://github.com/opengovsg/FormSG/pull/7849)

#### [v6.158.1](https://github.com/opengovsg/FormSG/compare/v6.158.0...v6.158.1)

> 5 November 2024

- fix: add debounce to break infinite call loop [`#7848`](https://github.com/opengovsg/FormSG/pull/7848)
- build: release v6.158.0 [`#7847`](https://github.com/opengovsg/FormSG/pull/7847)
- build: release 6.158.1 [`1a9c868`](https://github.com/opengovsg/FormSG/commit/1a9c868d4c2e3b15229a331c5e1e64cf48b58de2)

#### [v6.158.0](https://github.com/opengovsg/FormSG/compare/v6.157.0...v6.158.0)

> 5 November 2024

- build: merge release v6.157.0 to develop  [`#7846`](https://github.com/opengovsg/FormSG/pull/7846)
- fix: change email summary response row to represent table row instead of cell [`#7836`](https://github.com/opengovsg/FormSG/pull/7836)
- fix(deps): bump jose from 4.15.5 to 5.9.6 [`#7800`](https://github.com/opengovsg/FormSG/pull/7800)
- fix: set table field required false to cols instead of whole field [`#7839`](https://github.com/opengovsg/FormSG/pull/7839)
- build: release v6.157.0 [`#7837`](https://github.com/opengovsg/FormSG/pull/7837)
- chore: bump version to v6.158.0 [`2426d28`](https://github.com/opengovsg/FormSG/commit/2426d28cef5d7d488d9d2d63853397aefa217003)

#### [v6.157.0](https://github.com/opengovsg/FormSG/compare/v6.156.0...v6.157.0)

> 4 November 2024

- feat: magic form builder v1 (storage mode text prompt)  [`#7714`](https://github.com/opengovsg/FormSG/pull/7714)
- build: merge release to develop [`#7830`](https://github.com/opengovsg/FormSG/pull/7830)
- feat(i18n): restructure admin-form directory, add English translations [`#7815`](https://github.com/opengovsg/FormSG/pull/7815)
- chore(deps-dev): bump @types/lodash from 4.17.12 to 4.17.13 in /shared [`#7832`](https://github.com/opengovsg/FormSG/pull/7832)
- chore: update test snapshot [`#7831`](https://github.com/opengovsg/FormSG/pull/7831)
- build: release v6.156.0 [`#7828`](https://github.com/opengovsg/FormSG/pull/7828)
- chore: bump version to v6.157.0 [`1dc8b83`](https://github.com/opengovsg/FormSG/commit/1dc8b83e8767aa862fc978d72cfd9f033f0e3648)

#### [v6.156.0](https://github.com/opengovsg/FormSG/compare/v6.155.0...v6.156.0)

> 30 October 2024

- chore: bold text and link color [`#7829`](https://github.com/opengovsg/FormSG/pull/7829)
- chore: update all eslint packages [`#7827`](https://github.com/opengovsg/FormSG/pull/7827)
- chore: update all eslint packages [`#7823`](https://github.com/opengovsg/FormSG/pull/7823)
- feat: update CreateFormModel mrf copy [`#7822`](https://github.com/opengovsg/FormSG/pull/7822)
- feat: add migration script [`#7821`](https://github.com/opengovsg/FormSG/pull/7821)
- chore: avoid duplicated package name [`#7812`](https://github.com/opengovsg/FormSG/pull/7812)
- chore: update email bounce template [`#7788`](https://github.com/opengovsg/FormSG/pull/7788)
- fix(deps): bump elliptic from 6.5.7 to 6.6.0 [`#7819`](https://github.com/opengovsg/FormSG/pull/7819)
- chore(deps): bump elliptic from 6.5.5 to 6.6.0 in /frontend [`#7820`](https://github.com/opengovsg/FormSG/pull/7820)
- build: merge release v6.155.0 to develop [`#7818`](https://github.com/opengovsg/FormSG/pull/7818)
- chore: small letter [`#7817`](https://github.com/opengovsg/FormSG/pull/7817)
- build: release v6.155.0 [`#7816`](https://github.com/opengovsg/FormSG/pull/7816)
- chore: remove unused packages [`b1d6d60`](https://github.com/opengovsg/FormSG/commit/b1d6d6005b3fa46840bcbc469bb807bd133abf51)
- chore: bump version to v6.156.0 [`1b13853`](https://github.com/opengovsg/FormSG/commit/1b13853cf3cd23ab642143b3cea91cdc496bef2d)

#### [v6.155.0](https://github.com/opengovsg/FormSG/compare/v6.154.0...v6.155.0)

> 29 October 2024

- feat: move step1 email field to settings [`#7794`](https://github.com/opengovsg/FormSG/pull/7794)
- chore: remove legacy routes [`#7810`](https://github.com/opengovsg/FormSG/pull/7810)
- feat(singpass): singpass jwks config [`#7809`](https://github.com/opengovsg/FormSG/pull/7809)
- build: merge release v6.154.0 to develop [`#7808`](https://github.com/opengovsg/FormSG/pull/7808)
- * chore: fix typo on runner tag (#7799) [`#7806`](https://github.com/opengovsg/FormSG/pull/7806)
- fix(config): default S3 endpoint with region [`#7807`](https://github.com/opengovsg/FormSG/pull/7807)
- chore: bump version to v6.155.0 [`a88b028`](https://github.com/opengovsg/FormSG/commit/a88b0283d1717653e1accaf0974b503feece0a8b)

#### [v6.154.0](https://github.com/opengovsg/FormSG/compare/v6.153.0...v6.154.0)

> 28 October 2024

- feat(myinfo): update callback referral link [`#7560`](https://github.com/opengovsg/FormSG/pull/7560)
- chore(deps-dev): bump @types/promise-retry from 1.1.3 to 1.1.6 [`#7796`](https://github.com/opengovsg/FormSG/pull/7796)
- chore(deps-dev): bump @types/lodash from 4.17.10 to 4.17.12 in /shared [`#7798`](https://github.com/opengovsg/FormSG/pull/7798)
- build: merge release v6.153.0 to develop [`#7803`](https://github.com/opengovsg/FormSG/pull/7803)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 8.10.0 to 8.11.0 in /shared [`#7801`](https://github.com/opengovsg/FormSG/pull/7801)
- chore(deps-dev): bump @typescript-eslint/parser from 8.10.0 to 8.11.0 in /shared [`#7802`](https://github.com/opengovsg/FormSG/pull/7802)
- chore: fix typo on runner tag [`#7799`](https://github.com/opengovsg/FormSG/pull/7799)
- build: release v6.153.0 [`#7795`](https://github.com/opengovsg/FormSG/pull/7795)
- chore: bump version to v6.154.0 [`61d5116`](https://github.com/opengovsg/FormSG/commit/61d5116b043e9f1e4801ad89227784a206573d6b)

#### [v6.153.0](https://github.com/opengovsg/FormSG/compare/v6.152.0...v6.153.0)

> 20 October 2024

- chore(deps-dev): bump @types/jsonwebtoken from 9.0.6 to 9.0.7 [`#7790`](https://github.com/opengovsg/FormSG/pull/7790)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 8.8.1 to 8.10.0 in /shared [`#7792`](https://github.com/opengovsg/FormSG/pull/7792)
- fix(deps): bump libphonenumber-js from 1.11.11 to 1.11.12 in /shared [`#7791`](https://github.com/opengovsg/FormSG/pull/7791)
- chore(deps-dev): bump @typescript-eslint/parser from 8.8.1 to 8.10.0 in /shared [`#7793`](https://github.com/opengovsg/FormSG/pull/7793)
- test(emailpreview): chromatic support [`#7786`](https://github.com/opengovsg/FormSG/pull/7786)
- fix: update the form field type for v3 test cases [`#7787`](https://github.com/opengovsg/FormSG/pull/7787)
- feat: email response summary [`#7781`](https://github.com/opengovsg/FormSG/pull/7781)
- chore(deps-dev): bump @types/uid-generator from 2.0.3 to 2.0.6 [`#7784`](https://github.com/opengovsg/FormSG/pull/7784)
- chore(deps-dev): bump prettier from 3.3.2 to 3.3.3 [`#7785`](https://github.com/opengovsg/FormSG/pull/7785)
- fix: set form fields to use formfielddto type [`#7783`](https://github.com/opengovsg/FormSG/pull/7783)
- chore(deps-dev): bump ts-jest from 29.1.2 to 29.2.5 [`#7782`](https://github.com/opengovsg/FormSG/pull/7782)
- chore: upgrade ts-eslint to v8 [`#7759`](https://github.com/opengovsg/FormSG/pull/7759)
- build: merge release v6.152.0 to develop [`#7779`](https://github.com/opengovsg/FormSG/pull/7779)
- chore: manually upgrade webpack [`#7780`](https://github.com/opengovsg/FormSG/pull/7780)
- feat: no notify for steps after reject step [`#7771`](https://github.com/opengovsg/FormSG/pull/7771)
- feat: mrf be field validation [`#7718`](https://github.com/opengovsg/FormSG/pull/7718)
- chore(deps-dev): bump @types/promise-timeout from 1.3.0 to 1.3.3 [`#7775`](https://github.com/opengovsg/FormSG/pull/7775)
- build: release v6.152.0 [`#7773`](https://github.com/opengovsg/FormSG/pull/7773)
- chore: bump version to v6.153.0 [`07186a9`](https://github.com/opengovsg/FormSG/commit/07186a967d50577ced5b85feba3a55b7117b113b)

#### [v6.152.0](https://github.com/opengovsg/FormSG/compare/v6.151.2...v6.152.0)

> 14 October 2024

- build: release v6.152.0 to develop [`#7774`](https://github.com/opengovsg/FormSG/pull/7774)
- build: merge release v6.151.2 to develop [`#7770`](https://github.com/opengovsg/FormSG/pull/7770)
- chore: add paperless form banner [`#7767`](https://github.com/opengovsg/FormSG/pull/7767)
- fix(workflow): step 2 email subtitle [`#7766`](https://github.com/opengovsg/FormSG/pull/7766)
- chore: update port number for vite fe in docker compose yml [`#7772`](https://github.com/opengovsg/FormSG/pull/7772)
- chore(deps-dev): bump dompurify from 2.3.9 to 2.5.7 [`#7768`](https://github.com/opengovsg/FormSG/pull/7768)
- fix(deps): bump send and express [`#7769`](https://github.com/opengovsg/FormSG/pull/7769)
- fix(deps): bump jsdom from 24.1.0 to 25.0.1 [`#7730`](https://github.com/opengovsg/FormSG/pull/7730)
- fix: theme selector radio button UI [`#7765`](https://github.com/opengovsg/FormSG/pull/7765)
- chore(deps): update date-fns, date-fns-tz [`#7546`](https://github.com/opengovsg/FormSG/pull/7546)
- build: release v6.151.2 [`#7764`](https://github.com/opengovsg/FormSG/pull/7764)
- fix(react): remove strict mode, temporarily [`#7755`](https://github.com/opengovsg/FormSG/pull/7755)
- chore(deps): bump rollup from 4.21.3 to 4.24.0 in /frontend [`#7749`](https://github.com/opengovsg/FormSG/pull/7749)
- chore: bump version to v6.152.0 [`7c945cc`](https://github.com/opengovsg/FormSG/commit/7c945cce3b37041f6428c95266408b91767eeb77)

#### [v6.151.2](https://github.com/opengovsg/FormSG/compare/v6.151.1...v6.151.2)

> 9 October 2024

- fix(DateRangePicker): react migration date range gap [`#7763`](https://github.com/opengovsg/FormSG/pull/7763)
- build: release v6.151.1 [`#7762`](https://github.com/opengovsg/FormSG/pull/7762)
- chore: bump version to 6.151.2 [`24825ae`](https://github.com/opengovsg/FormSG/commit/24825aeb677af2d3f61e5b2e68cf765576369fe6)

#### [v6.151.1](https://github.com/opengovsg/FormSG/compare/v6.151.0...v6.151.1)

> 9 October 2024

- fix(mrf): prevent infinite loop on r2 [`#7761`](https://github.com/opengovsg/FormSG/pull/7761)
- build: release v6.151.0 [`#7750`](https://github.com/opengovsg/FormSG/pull/7750)
- chore: bump version to 6.151.1 [`de31127`](https://github.com/opengovsg/FormSG/commit/de31127c4c94d1e9b7e8ac16d74e7d254fef3464)

#### [v6.151.0](https://github.com/opengovsg/FormSG/compare/v6.150.1...v6.151.0)

> 8 October 2024

- fix: regression on dropdown input, workflow save action step component [`#7754`](https://github.com/opengovsg/FormSG/pull/7754)
- build: merge release v6.150.1 to develop [`#7753`](https://github.com/opengovsg/FormSG/pull/7753)
- chore: bump version to v6.150.1 [`#7752`](https://github.com/opengovsg/FormSG/pull/7752)
- build: merge release v6.150.0 to develop [`#7748`](https://github.com/opengovsg/FormSG/pull/7748)
- feat: migrate from CRA4 to Vite, Storybook to v8, jest to Vitest [`#7285`](https://github.com/opengovsg/FormSG/pull/7285)
- chore(deps-dev): bump @types/lodash from 4.17.9 to 4.17.10 in /shared [`#7744`](https://github.com/opengovsg/FormSG/pull/7744)
- fix(deps): bump libphonenumber-js from 1.11.10 to 1.11.11 in /shared [`#7746`](https://github.com/opengovsg/FormSG/pull/7746)
- fix(deps): bump libphonenumber-js from 1.11.9 to 1.11.10 in /shared [`#7743`](https://github.com/opengovsg/FormSG/pull/7743)
- chore: bump version to v6.151.0 [`8b5bdc6`](https://github.com/opengovsg/FormSG/commit/8b5bdc618845fce5eb9e25b674b5ec161a6ceaf9)

#### [v6.150.1](https://github.com/opengovsg/FormSG/compare/v6.150.0...v6.150.1)

> 7 October 2024

- fix: radio button saving others despite not selected [`#7751`](https://github.com/opengovsg/FormSG/pull/7751)
- build: release v6.150.0 [`#7741`](https://github.com/opengovsg/FormSG/pull/7741)
- chore: bump version to 6.150.1 [`f52a92e`](https://github.com/opengovsg/FormSG/commit/f52a92e39513f6d8477af7595d42ba8a069a8a7c)

#### [v6.150.0](https://github.com/opengovsg/FormSG/compare/v6.149.3...v6.150.0)

> 2 October 2024

- fix: ordering of arguments for bounce service functions [`#7739`](https://github.com/opengovsg/FormSG/pull/7739)
- build: merge v6.149.3 to develop [`#7740`](https://github.com/opengovsg/FormSG/pull/7740)
- fix: logic active step padding (#7737) [`#7738`](https://github.com/opengovsg/FormSG/pull/7738)
- chore: remove container naming on docker-compose [`#7721`](https://github.com/opengovsg/FormSG/pull/7721)
- chore: allow empty coveralls to pass [`#7726`](https://github.com/opengovsg/FormSG/pull/7726)
- build: merge release v6.149.0 to develop [`#7727`](https://github.com/opengovsg/FormSG/pull/7727)
- fix(deps): bump @joi/date from 2.1.0 to 2.1.1 [`#7723`](https://github.com/opengovsg/FormSG/pull/7723)
- chore: bump version to v6.150.0 [`5c5a215`](https://github.com/opengovsg/FormSG/commit/5c5a215d23f1f4f6e707bbb9cb33fc44b8688f15)
- chore: bump version to 6.149.3 [`f427462`](https://github.com/opengovsg/FormSG/commit/f427462d3d7a6a24112063369416a7055e753ab1)

#### [v6.149.3](https://github.com/opengovsg/FormSG/compare/v6.149.2...v6.149.3)

> 1 October 2024

- fix: logic active step padding [`#7737`](https://github.com/opengovsg/FormSG/pull/7737)
- build: release 6.149.2 [`#7734`](https://github.com/opengovsg/FormSG/pull/7734)
- chore: bump version to 6.149.3 [`c10f11f`](https://github.com/opengovsg/FormSG/commit/c10f11f72b3c97daecb4ced6f46009422a18c688)

#### [v6.149.2](https://github.com/opengovsg/FormSG/compare/v6.149.1...v6.149.2)

> 27 September 2024

- fix: ses default configset [`#7733`](https://github.com/opengovsg/FormSG/pull/7733)
- build: release 6.149.1  [`#7729`](https://github.com/opengovsg/FormSG/pull/7729)
- feat: explicitly specify configset [`f4c78cb`](https://github.com/opengovsg/FormSG/commit/f4c78cb0d342bb1c6241602910dc711ee6703815)
- chore: bump version to 6.149.2 [`e865ad8`](https://github.com/opengovsg/FormSG/commit/e865ad89c862f441b4097b10f9a966033a72f1ce)

#### [v6.149.1](https://github.com/opengovsg/FormSG/compare/v6.149.0...v6.149.1)

> 26 September 2024

- fix: mrf visual issues [`#7728`](https://github.com/opengovsg/FormSG/pull/7728)
- build: release v6.149.0 [`#7725`](https://github.com/opengovsg/FormSG/pull/7725)
- chore: bump version to 6.149.1 [`ccfd1ec`](https://github.com/opengovsg/FormSG/commit/ccfd1ec21d59024bfec4534af4a96886ca61168c)

#### [v6.149.0](https://github.com/opengovsg/FormSG/compare/v6.148.0...v6.149.0)

> 26 September 2024

- build: merge release v6.148.0 to develop [`#7724`](https://github.com/opengovsg/FormSG/pull/7724)
- feat: approvals for mrf  [`#7636`](https://github.com/opengovsg/FormSG/pull/7636)
- fix: coverall allow empty lcov [`#7722`](https://github.com/opengovsg/FormSG/pull/7722)
- chore: remove p-queue from be [`#7693`](https://github.com/opengovsg/FormSG/pull/7693)
- chore: add comments clarifying potentially confusing terms [`#7694`](https://github.com/opengovsg/FormSG/pull/7694)
- ci(Mergify): configuration update [`#7720`](https://github.com/opengovsg/FormSG/pull/7720)
- chore: Revert "chore(deps-dev): bump jest-environment-jsdom from 29.5.0 to 29.7.0" [`#7719`](https://github.com/opengovsg/FormSG/pull/7719)
- feat(tracking): mrf workflow + creation [`#7704`](https://github.com/opengovsg/FormSG/pull/7704)
- chore(deps-dev): bump @types/lodash from 4.17.7 to 4.17.9 in /shared [`#7717`](https://github.com/opengovsg/FormSG/pull/7717)
- fix(deps): bump libphonenumber-js from 1.11.8 to 1.11.9 in /shared [`#7713`](https://github.com/opengovsg/FormSG/pull/7713)
- chore(deps-dev): bump @babel/preset-env from 7.25.3 to 7.25.4 [`#7711`](https://github.com/opengovsg/FormSG/pull/7711)
- fix(deps): bump express-rate-limit from 7.2.0 to 7.4.0 [`#7710`](https://github.com/opengovsg/FormSG/pull/7710)
- chore(deps-dev): bump @types/busboy from 1.5.3 to 1.5.4 [`#7709`](https://github.com/opengovsg/FormSG/pull/7709)
- chore(deps-dev): bump @stoplight/prism-cli from 5.5.4 to 5.10.0 [`#7708`](https://github.com/opengovsg/FormSG/pull/7708)
- chore(deps-dev): bump jest-environment-jsdom from 29.5.0 to 29.7.0 [`#7707`](https://github.com/opengovsg/FormSG/pull/7707)
- chore(deps-dev): bump eslint-plugin-prettier from 5.1.3 to 5.2.1 [`#7706`](https://github.com/opengovsg/FormSG/pull/7706)
- fix(deps): bump aws-sdk from 2.1659.0 to 2.1691.0 [`#7703`](https://github.com/opengovsg/FormSG/pull/7703)
- fix(deps): jest extended upgrade to 4.0.2 [`#7698`](https://github.com/opengovsg/FormSG/pull/7698)
- fix(deps): bump dotenv from 16.0.3 to 16.4.5 [`#7702`](https://github.com/opengovsg/FormSG/pull/7702)
- fix(deps): bump @aws-sdk/client-lambda from 3.414.0 to 3.654.0 [`#7701`](https://github.com/opengovsg/FormSG/pull/7701)
- fix(deps): bump axios from 1.7.4 to 1.7.7 [`#7699`](https://github.com/opengovsg/FormSG/pull/7699)
- fix(deps): bump opossum and @types/opossum [`#7593`](https://github.com/opengovsg/FormSG/pull/7593)
- fix(deps): bump neverthrow from 6.1.0 to 8.0.0 [`#7697`](https://github.com/opengovsg/FormSG/pull/7697)
- chore(deps-dev): bump @types/dedent from 0.7.0 to 0.7.2 [`#7696`](https://github.com/opengovsg/FormSG/pull/7696)
- fix(deps): bump @opengovsg/sgid-client from 2.0.0 to 2.2.0 [`#7687`](https://github.com/opengovsg/FormSG/pull/7687)
- chore: remove unused deps [`#7685`](https://github.com/opengovsg/FormSG/pull/7685)
- fix: chromatic build failure [`#7684`](https://github.com/opengovsg/FormSG/pull/7684)
- build: release v6.148.0 [`#7683`](https://github.com/opengovsg/FormSG/pull/7683)
- chore: bump version to v6.149.0 [`72579e0`](https://github.com/opengovsg/FormSG/commit/72579e0fa49048430da34fd9ceae08949be41440)

#### [v6.148.0](https://github.com/opengovsg/FormSG/compare/v6.147.1...v6.148.0)

> 16 September 2024

- build: merge release v6.147.1 to develop [`#7681`](https://github.com/opengovsg/FormSG/pull/7681)
- chore: remove unused deps [`#7676`](https://github.com/opengovsg/FormSG/pull/7676)
- feat: add betaflag on submission key [`#7677`](https://github.com/opengovsg/FormSG/pull/7677)
- chore: update migrate to latest husky syntax [`#7675`](https://github.com/opengovsg/FormSG/pull/7675)
- chore(deps-dev): bump @opengovsg/mockpass from 4.3.2 to 4.3.4 [`#7679`](https://github.com/opengovsg/FormSG/pull/7679)
- fix(deps): bump hot-shots from 10.0.0 to 10.1.1 [`#7678`](https://github.com/opengovsg/FormSG/pull/7678)
- chore(deps): bump axios from 1.6.5 to 1.7.7 in /frontend [`#7674`](https://github.com/opengovsg/FormSG/pull/7674)
- chore(deps-dev): bump husky from 8.0.3 to 9.1.6 [`#7673`](https://github.com/opengovsg/FormSG/pull/7673)
- build: release 6.174.1 [`#7672`](https://github.com/opengovsg/FormSG/pull/7672)
- chore: bump version to v6.148.0 [`ae76291`](https://github.com/opengovsg/FormSG/commit/ae762918dffa3f0bcba0e0d25dd5e5c5623e435c)

#### [v6.147.1](https://github.com/opengovsg/FormSG/compare/v6.147.0...v6.147.1)

> 12 September 2024

- fix: change #black to #000000 in singpass logo [`#7671`](https://github.com/opengovsg/FormSG/pull/7671)
- build: release v6.147.0 [`#7670`](https://github.com/opengovsg/FormSG/pull/7670)
- chore: bump version to 6.147.1 [`383e003`](https://github.com/opengovsg/FormSG/commit/383e0032ada72551c5db4d53613c2035f52fb6fb)

#### [v6.147.0](https://github.com/opengovsg/FormSG/compare/v6.146.1...v6.147.0)

> 12 September 2024

- chore: standardize singpass logo svg color [`#7669`](https://github.com/opengovsg/FormSG/pull/7669)
- chore: update upload-artifact version [`#7668`](https://github.com/opengovsg/FormSG/pull/7668)
- test: mock date when rendering shimmer dates [`#7663`](https://github.com/opengovsg/FormSG/pull/7663)
- fix: tighten gstatic.cn csp config [`#7666`](https://github.com/opengovsg/FormSG/pull/7666)
- build: merge release v6.146.1 to develop [`#7664`](https://github.com/opengovsg/FormSG/pull/7664)
- chore: remove ga injection to ejs [`#7665`](https://github.com/opengovsg/FormSG/pull/7665)
- test: add ogp-codeql to ci [`#7667`](https://github.com/opengovsg/FormSG/pull/7667)
- chore(deps): bump body-parser and express in /frontend [`#7662`](https://github.com/opengovsg/FormSG/pull/7662)
- fix(deps): bump body-parser and express [`#7661`](https://github.com/opengovsg/FormSG/pull/7661)
- test: mock date within test [`#7653`](https://github.com/opengovsg/FormSG/pull/7653)
- fix: check existence of response id in attachment map for body v3  [`#7659`](https://github.com/opengovsg/FormSG/pull/7659)
- fix(deps): bump libphonenumber-js from 1.11.7 to 1.11.8 in /shared [`#7660`](https://github.com/opengovsg/FormSG/pull/7660)
- build: release v6.146.1 [`#7657`](https://github.com/opengovsg/FormSG/pull/7657)
- chore: fix modal title typo [`#7651`](https://github.com/opengovsg/FormSG/pull/7651)
- fix(deps): bump type-fest from 4.26.0 to 4.26.1 in /shared [`#7650`](https://github.com/opengovsg/FormSG/pull/7650)
- chore: update dropndrag language [`#7649`](https://github.com/opengovsg/FormSG/pull/7649)
- build: merge release v6.146.0 to develop [`#7648`](https://github.com/opengovsg/FormSG/pull/7648)
- fix(deps): bump zod from 3.22.4 to 3.23.8 [`#7646`](https://github.com/opengovsg/FormSG/pull/7646)
- fix(deps): bump dd-trace from 3.37.0 to 5.22.0 [`#7635`](https://github.com/opengovsg/FormSG/pull/7635)
- chore: bump version to v6.147.0 [`378202b`](https://github.com/opengovsg/FormSG/commit/378202b194414a63bc511234048a2dab0b86c180)

#### [v6.146.1](https://github.com/opengovsg/FormSG/compare/v6.146.0...v6.146.1)

> 10 September 2024

- fix(MRF): disable hasBeenScanned [`#7652`](https://github.com/opengovsg/FormSG/pull/7652)
- build: release v6.146.0 [`#7644`](https://github.com/opengovsg/FormSG/pull/7644)
- chore: bump version to v6.146.1 [`cfc3ebd`](https://github.com/opengovsg/FormSG/commit/cfc3ebd056c7d991a31cf945aa48f3713a0edf4f)

#### [v6.146.0](https://github.com/opengovsg/FormSG/compare/v6.145.0...v6.146.0)

> 4 September 2024

- build: merge release to develop [`#7643`](https://github.com/opengovsg/FormSG/pull/7643)
- feat: email notifications for mrf completed workflows  [`#7597`](https://github.com/opengovsg/FormSG/pull/7597)
- build: release v6.145.0 [`#7637`](https://github.com/opengovsg/FormSG/pull/7637)
- chore: bump version to v6.146.0 [`7cc7d92`](https://github.com/opengovsg/FormSG/commit/7cc7d9235636d7a6b55f32d6e7214ced74078ee2)

#### [v6.145.0](https://github.com/opengovsg/FormSG/compare/v6.144.0...v6.145.0)

> 2 September 2024

- feat(form-issue): add rate-limit [`#7633`](https://github.com/opengovsg/FormSG/pull/7633)
- fix: set disable props on field [`#7634`](https://github.com/opengovsg/FormSG/pull/7634)
- fix(deps): bump type-fest from 4.25.0 to 4.26.0 in /shared [`#7632`](https://github.com/opengovsg/FormSG/pull/7632)
- chore(deps-dev): bump @types/http-errors from 2.0.1 to 2.0.4 [`#7627`](https://github.com/opengovsg/FormSG/pull/7627)
- build: merge release v6.144.0 to develop [`#7624`](https://github.com/opengovsg/FormSG/pull/7624)
- docs: remove angular from CREDITS.md [`#7577`](https://github.com/opengovsg/FormSG/pull/7577)
- build: release v6.144.0 [`#7623`](https://github.com/opengovsg/FormSG/pull/7623)
- chore: bump version to v6.145.0 [`a498d4b`](https://github.com/opengovsg/FormSG/commit/a498d4bcf8003cc4eaffc1c6969b1cd3a596b1cf)

#### [v6.144.0](https://github.com/opengovsg/FormSG/compare/v6.143.1...v6.144.0)

> 26 August 2024

- feat(nric): remove override flag [`#7620`](https://github.com/opengovsg/FormSG/pull/7620)
- chore(nric): remove nric collection description [`#7621`](https://github.com/opengovsg/FormSG/pull/7621)
- feat(nric): set default to false [`#7619`](https://github.com/opengovsg/FormSG/pull/7619)
- build: merge release v6.143.1 to develop [`#7622`](https://github.com/opengovsg/FormSG/pull/7622)
- build: release v6.143.1 [`#7618`](https://github.com/opengovsg/FormSG/pull/7618)
- build: release v6.143.0 to develop [`#7616`](https://github.com/opengovsg/FormSG/pull/7616)
- chore(scripts): set isSubmitterIdCollectionEnabled to true [`#7615`](https://github.com/opengovsg/FormSG/pull/7615)
- chore(deps-dev): bump core-js from 3.28.0 to 3.38.1 [`#7613`](https://github.com/opengovsg/FormSG/pull/7613)
- fix(deps): bump jwk-to-pem from 2.0.5 to 2.0.6 [`#7612`](https://github.com/opengovsg/FormSG/pull/7612)
- chore(deps-dev): bump @types/bluebird from 3.5.38 to 3.5.42 [`#7611`](https://github.com/opengovsg/FormSG/pull/7611)
- chore: bump version to v6.144.0 [`65b1b25`](https://github.com/opengovsg/FormSG/commit/65b1b25e197bcea55c034c103bd1096b01d7a625)

#### [v6.143.1](https://github.com/opengovsg/FormSG/compare/v6.143.0...v6.143.1)

> 22 August 2024

- fix(mrf): ensure number of non-editable fields are still present [`#7617`](https://github.com/opengovsg/FormSG/pull/7617)
- build: release v6.143.0 [`#7610`](https://github.com/opengovsg/FormSG/pull/7610)
- chore: bump version to v6.143.0 [`9db06d4`](https://github.com/opengovsg/FormSG/commit/9db06d4f164b9d1848b5f871812ed1fec50416c0)

#### [v6.143.0](https://github.com/opengovsg/FormSG/compare/v6.142.0...v6.143.0)

> 20 August 2024

- feat: change nric mask toggle to nric collection toggle [`#7566`](https://github.com/opengovsg/FormSG/pull/7566)
- fix(deps): bump type-fest from 4.24.0 to 4.25.0 in /shared [`#7606`](https://github.com/opengovsg/FormSG/pull/7606)
- chore(deps-dev): bump elliptic from 6.5.4 to 6.5.7 in /frontend [`#7605`](https://github.com/opengovsg/FormSG/pull/7605)
- fix(deps): bump elliptic from 6.5.4 to 6.5.7 [`#7604`](https://github.com/opengovsg/FormSG/pull/7604)
- fix(deps): bump libphonenumber-js from 1.11.5 to 1.11.7 in /shared [`#7603`](https://github.com/opengovsg/FormSG/pull/7603)
- build: merge release v6.142.0 to develop [`#7602`](https://github.com/opengovsg/FormSG/pull/7602)
- build: release v6.142.0 [`#7601`](https://github.com/opengovsg/FormSG/pull/7601)
- chore: bump version to v6.143.0 [`377e808`](https://github.com/opengovsg/FormSG/commit/377e808ba4c62f687f798bcf1fe7831e45768512)

#### [v6.142.0](https://github.com/opengovsg/FormSG/compare/v6.141.0...v6.142.0)

> 15 August 2024

- chore(myinfo): update myinfo nationalities list 15 aug 2024 [`#7600`](https://github.com/opengovsg/FormSG/pull/7600)
- build: merge release v6.141.0 to develop [`#7599`](https://github.com/opengovsg/FormSG/pull/7599)
- chore(myinfo): update myinfo race list 15-aug-2024 [`#7598`](https://github.com/opengovsg/FormSG/pull/7598)
- build: release v6.141.0 [`#7592`](https://github.com/opengovsg/FormSG/pull/7592)
- fix(deps): bump axios from 1.6.5 to 1.7.4 [`#7596`](https://github.com/opengovsg/FormSG/pull/7596)
- chore: bump version to v6.142.0 [`1789ce0`](https://github.com/opengovsg/FormSG/commit/1789ce02f32735f1aafa68808a463e3503fabb0a)

#### [v6.141.0](https://github.com/opengovsg/FormSG/compare/v6.140.0...v6.141.0)

> 13 August 2024

- build: merge release v6.140.0 to develop [`#7591`](https://github.com/opengovsg/FormSG/pull/7591)
- feat: support nric whitelisting  [`#7534`](https://github.com/opengovsg/FormSG/pull/7534)
- fix: add nonce to script-src directive [`#7578`](https://github.com/opengovsg/FormSG/pull/7578)
- chore(deps-dev): bump @babel/preset-env from 7.22.5 to 7.25.3 [`#7586`](https://github.com/opengovsg/FormSG/pull/7586)
- chore: remove unused props [`#7585`](https://github.com/opengovsg/FormSG/pull/7585)
- feat(admin-form): implement drag and drop functionality [`#7372`](https://github.com/opengovsg/FormSG/pull/7372)
- fix: settings page resets position glitch [`#7582`](https://github.com/opengovsg/FormSG/pull/7582)
- fix(deps): bump type-fest from 4.23.0 to 4.24.0 in /shared [`#7583`](https://github.com/opengovsg/FormSG/pull/7583)
- chore: move label to tab [`#7581`](https://github.com/opengovsg/FormSG/pull/7581)
- build: release v6.140.0 [`#7580`](https://github.com/opengovsg/FormSG/pull/7580)
- chore: bump version to v6.141.0 [`e9b60f7`](https://github.com/opengovsg/FormSG/commit/e9b60f7983dcd7e3a10a41268309930a7fecd12b)

#### [v6.140.0](https://github.com/opengovsg/FormSG/compare/v6.139.0...v6.140.0)

> 8 August 2024

- refactor: worker pool [`#7553`](https://github.com/opengovsg/FormSG/pull/7553)
- chore(admin): mrf v1.1 content [`#7579`](https://github.com/opengovsg/FormSG/pull/7579)
- build: merge release v6.139.0 to develop [`#7575`](https://github.com/opengovsg/FormSG/pull/7575)
- docs: remove Sentry references and .sentryignore file [`#7573`](https://github.com/opengovsg/FormSG/pull/7573)
- build: release v6.139.0 [`#7564`](https://github.com/opengovsg/FormSG/pull/7564)
- chore: bump version to v6.140.0 [`5ff8367`](https://github.com/opengovsg/FormSG/commit/5ff83673930cd9f63e967953b58bc22824e96cb1)

#### [v6.139.0](https://github.com/opengovsg/FormSG/compare/v6.138.0...v6.139.0)

> 6 August 2024

- fix: forbid stripe acc connection with pdf summary enabled [`#7570`](https://github.com/opengovsg/FormSG/pull/7570)
- fix: failing gh actions due to runner out of disk space  [`#7565`](https://github.com/opengovsg/FormSG/pull/7565)
- fix: enable pdf attachment for encrypt mode forms [`#7523`](https://github.com/opengovsg/FormSG/pull/7523)
- build: merge release v6.138.0 to develop [`#7559`](https://github.com/opengovsg/FormSG/pull/7559)
- chore: remove unused sgid toggle [`#7563`](https://github.com/opengovsg/FormSG/pull/7563)
- build: release v6.138.0 [`#7558`](https://github.com/opengovsg/FormSG/pull/7558)
- chore: bump version to v6.139.0 [`90ff12e`](https://github.com/opengovsg/FormSG/commit/90ff12e2178e29bc351fe6ef7c4b054a647b4258)

#### [v6.138.0](https://github.com/opengovsg/FormSG/compare/v6.137.0...v6.138.0)

> 1 August 2024

- fix: statsD default route not found [`#7551`](https://github.com/opengovsg/FormSG/pull/7551)
- feat(fe-quality): updating outdated links and copy content [`#7552`](https://github.com/opengovsg/FormSG/pull/7552)
- fix: mock statsD client during dev/test env [`#7550`](https://github.com/opengovsg/FormSG/pull/7550)
- fix(deps): bump libphonenumber-js from 1.11.4 to 1.11.5 in /shared [`#7547`](https://github.com/opengovsg/FormSG/pull/7547)
- chore(deps-dev): bump eslint-plugin-simple-import-sort from 12.1.0 to 12.1.1 [`#7544`](https://github.com/opengovsg/FormSG/pull/7544)
- chore(ci): pipe test coverage results to datadog [`#7542`](https://github.com/opengovsg/FormSG/pull/7542)
- fix(deps): bump type-fest from 4.22.1 to 4.23.0 in /shared [`#7541`](https://github.com/opengovsg/FormSG/pull/7541)
- fix(deps): bump type-fest from 4.22.0 to 4.22.1 in /shared [`#7540`](https://github.com/opengovsg/FormSG/pull/7540)
- chore: add simple fix to date format for sample form submission api [`#7539`](https://github.com/opengovsg/FormSG/pull/7539)
- fix(deps): bump type-fest from 4.21.0 to 4.22.0 in /shared [`#7536`](https://github.com/opengovsg/FormSG/pull/7536)
- chore(deps-dev): bump eslint-plugin-prettier from 5.1.3 to 5.2.1 in /shared [`#7535`](https://github.com/opengovsg/FormSG/pull/7535)
- build: merge release v6.137.0 to develop [`#7533`](https://github.com/opengovsg/FormSG/pull/7533)
- build: release v6.137.0 [`#7532`](https://github.com/opengovsg/FormSG/pull/7532)
- chore: bump version to v6.138.0 [`c7fcadc`](https://github.com/opengovsg/FormSG/commit/c7fcadc8c6f29a379d57b54c9d795282837bcc99)

#### [v6.137.0](https://github.com/opengovsg/FormSG/compare/v6.136.0...v6.137.0)

> 17 July 2024

- chore(frontend): remove isSingleSubmission toggle for email mode form… [`#7530`](https://github.com/opengovsg/FormSG/pull/7530)
- build: merge release v6.136.0 to develop [`#7531`](https://github.com/opengovsg/FormSG/pull/7531)
- build: release v6.136.0 [`#7528`](https://github.com/opengovsg/FormSG/pull/7528)
- chore: bump version to v6.137.0 [`fd05950`](https://github.com/opengovsg/FormSG/commit/fd05950516c2324bf2fdaa65b2a8a2349d707d41)
- chore(Frontend): remove isSingleSubmission toggle for email mode form that have not yet enabled it [`de48cc0`](https://github.com/opengovsg/FormSG/commit/de48cc018e9d15d1109a7d09845fcaf6734b35c1)

#### [v6.136.0](https://github.com/opengovsg/FormSG/compare/v6.135.0...v6.136.0)

> 17 July 2024

- chore(login): remove payment banner [`#7529`](https://github.com/opengovsg/FormSG/pull/7529)
- chore(deps-dev): bump @types/lodash from 4.17.6 to 4.17.7 in /shared [`#7527`](https://github.com/opengovsg/FormSG/pull/7527)
- fix: move dd span tags to separate field [`#7524`](https://github.com/opengovsg/FormSG/pull/7524)
- chore: remove old banner [`#7525`](https://github.com/opengovsg/FormSG/pull/7525)
- build: merge release v6.135.0 to develop [`#7520`](https://github.com/opengovsg/FormSG/pull/7520)
- fix(deps): bump ts-essentials from 9.4.1 to 10.0.1 [`#7522`](https://github.com/opengovsg/FormSG/pull/7522)
- chore(deps-dev): bump @types/mongodb-uri from 0.9.1 to 0.9.4 [`#7521`](https://github.com/opengovsg/FormSG/pull/7521)
- build: release v6.135.0 [`#7519`](https://github.com/opengovsg/FormSG/pull/7519)
- chore: bump version to v6.136.0 [`55526b3`](https://github.com/opengovsg/FormSG/commit/55526b3a75114ca569e04dd265efc75de483ee4f)

#### [v6.135.0](https://github.com/opengovsg/FormSG/compare/v6.134.1...v6.135.0)

> 15 July 2024

- build: merge release v6.134.1 to develop [`#7517`](https://github.com/opengovsg/FormSG/pull/7517)
- feat: allows PR titles to start with "hotfix" [`#7518`](https://github.com/opengovsg/FormSG/pull/7518)
- fix: add the code to error tag in datadog traces [`#7499`](https://github.com/opengovsg/FormSG/pull/7499)
- chore(deps-dev): bump prettier from 3.3.2 to 3.3.3 in /shared [`#7516`](https://github.com/opengovsg/FormSG/pull/7516)
- chore(deps-dev): bump @babel/plugin-transform-runtime from 7.21.4 to 7.24.7 [`#7514`](https://github.com/opengovsg/FormSG/pull/7514)
- fix(deps): bump aws-sdk from 2.1585.0 to 2.1659.0 [`#7513`](https://github.com/opengovsg/FormSG/pull/7513)
- chore(deps-dev): bump @opengovsg/mockpass from 4.1.0 to 4.3.2 [`#7512`](https://github.com/opengovsg/FormSG/pull/7512)
- feat: single submission per nric [`#7448`](https://github.com/opengovsg/FormSG/pull/7448)
- fix: disable pdf attachment feature for encrypt forms [`#7511`](https://github.com/opengovsg/FormSG/pull/7511)
- chore(deps-dev): bump @types/lodash from 4.14.191 to 4.17.6 [`#7507`](https://github.com/opengovsg/FormSG/pull/7507)
- chore(deps-dev): bump @playwright/test from 1.34.3 to 1.45.1 [`#7506`](https://github.com/opengovsg/FormSG/pull/7506)
- chore(deps-dev): bump typescript from 4.9.4 to 4.9.5 [`#7503`](https://github.com/opengovsg/FormSG/pull/7503)
- build: merge release v6.134.0 to develop [`#7500`](https://github.com/opengovsg/FormSG/pull/7500)
- feat: support corppass and add unit tests to ensure submitterId correctness and hashing for corppass [`28bcdfe`](https://github.com/opengovsg/FormSG/commit/28bcdfe0e5ea99adc3695ac552db33f4c3415289)
- feat: add blocking check if submitterId duplicated [`2503ef4`](https://github.com/opengovsg/FormSG/commit/2503ef49c077d5eb83964b3d9fcd27b374b15ad2)
- feat: add controller test for isSingleSubmission validation and submitterId hashing [`e7b6dfc`](https://github.com/opengovsg/FormSG/commit/e7b6dfc13b2f2b83304d851ab1b7fdc78903e63a)

#### [v6.134.1](https://github.com/opengovsg/FormSG/compare/v6.134.0...v6.134.1)

> 12 July 2024

- build: release v6.134.0 [`#7498`](https://github.com/opengovsg/FormSG/pull/7498)
- chore: bump version to v6.134.1 [`85ea0a3`](https://github.com/opengovsg/FormSG/commit/85ea0a398481a4cbbbf01dd2192144b82cad4086)
- fix: lock toggle for encrypt forms [`f22b718`](https://github.com/opengovsg/FormSG/commit/f22b71862ee0638f5b68ae1ca8cc1221a79d6bc8)

#### [v6.134.0](https://github.com/opengovsg/FormSG/compare/v6.133.0...v6.134.0)

> 11 July 2024

- fix(deps): bump helmet from 6.0.1 to 7.1.0 [`#7242`](https://github.com/opengovsg/FormSG/pull/7242)
- feat(errors): revamp business logic error codes [`#7443`](https://github.com/opengovsg/FormSG/pull/7443)
- chore(deps-dev): bump lint-staged from 13.1.0 to 15.2.7 [`#7487`](https://github.com/opengovsg/FormSG/pull/7487)
- chore(deps-dev): bump supertest-session from 4.1.0 to 5.0.1 [`#7493`](https://github.com/opengovsg/FormSG/pull/7493)
- fix(deps): bump hot-shots from 9.3.0 to 10.0.0 [`#7490`](https://github.com/opengovsg/FormSG/pull/7490)
- fix: fix issue where attachments would fail locally [`#7496`](https://github.com/opengovsg/FormSG/pull/7496)
- feat(i18n): replace hardcoded string values for AdminFormNavbar [`#7456`](https://github.com/opengovsg/FormSG/pull/7456)
- build: merge release v6.133.0 to develop [`#7494`](https://github.com/opengovsg/FormSG/pull/7494)
- build: release v6.133.0 [`#7483`](https://github.com/opengovsg/FormSG/pull/7483)
- chore(deps-dev): bump @types/ejs from 3.1.1 to 3.1.5 [`#7492`](https://github.com/opengovsg/FormSG/pull/7492)
- chore(deps-dev): bump @types/sns-validator from 0.3.1 to 0.3.3 [`#7491`](https://github.com/opengovsg/FormSG/pull/7491)
- fix(deps): bump html-entities from 2.3.3 to 2.5.2 [`#7489`](https://github.com/opengovsg/FormSG/pull/7489)
- fix(deps): bump fp-ts from 2.13.1 to 2.16.8 [`#7485`](https://github.com/opengovsg/FormSG/pull/7485)
- chore(deps-dev): bump eslint-plugin-jest from 28.5.0 to 28.6.0 [`#7484`](https://github.com/opengovsg/FormSG/pull/7484)
- chore: bump version to v6.134.0 [`8d77390`](https://github.com/opengovsg/FormSG/commit/8d773908d028ce0d4d1352887dfd4cd4c41551b2)

#### [v6.133.0](https://github.com/opengovsg/FormSG/compare/v6.132.0...v6.133.0)

> 7 July 2024

- feat(btn): frm 1723 internal flow postman [`#7343`](https://github.com/opengovsg/FormSG/pull/7343)
- chore(deps): bump next and react-email in /react-email-preview [`#7375`](https://github.com/opengovsg/FormSG/pull/7375)
- feat: rename placeholder for logic and mrf components [`#7482`](https://github.com/opengovsg/FormSG/pull/7482)
- chore(deps): remove sentry [`#7480`](https://github.com/opengovsg/FormSG/pull/7480)
- fix(reddot): hide on mrf [`#7481`](https://github.com/opengovsg/FormSG/pull/7481)
- feat(admin-dashboard): add response mode text next to form title on dashboard [`#7462`](https://github.com/opengovsg/FormSG/pull/7462)
- fix(deps): bump jsdom from 21.1.1 to 24.1.0 [`#7345`](https://github.com/opengovsg/FormSG/pull/7345)
- chore(deps-dev): bump @types/jsonwebtoken from 8.5.9 to 9.0.6 [`#7478`](https://github.com/opengovsg/FormSG/pull/7478)
- feat: add reddot on email noti [`#7463`](https://github.com/opengovsg/FormSG/pull/7463)
- chore(privacy policy): update clause 6.3 [`#7477`](https://github.com/opengovsg/FormSG/pull/7477)
- fix(deps): bump uuid and @types/uuid [`#7467`](https://github.com/opengovsg/FormSG/pull/7467)
- feat: add reddot to mrf workflow [`#7428`](https://github.com/opengovsg/FormSG/pull/7428)
- refactor: generalize user seen flag [`#7422`](https://github.com/opengovsg/FormSG/pull/7422)
- feat: add pdf attachments for encrypt forms [`#7470`](https://github.com/opengovsg/FormSG/pull/7470)
- build: merge release v6.132.0 to develop [`#7474`](https://github.com/opengovsg/FormSG/pull/7474)
- build: release v6.132.0 [`#7473`](https://github.com/opengovsg/FormSG/pull/7473)
- add reddot to mrf workflow [`a044b80`](https://github.com/opengovsg/FormSG/commit/a044b805076b6ad14b44fd7baf7c2d73ba73bddc)
- handle old last seen route [`d883952`](https://github.com/opengovsg/FormSG/commit/d883952df327928e92d007c46fae427851a5dc7a)
- chore: bump version to v6.133.0 [`0c7086b`](https://github.com/opengovsg/FormSG/commit/0c7086b46cf7e162dff1f3815c2104b7d32925f4)

#### [v6.132.0](https://github.com/opengovsg/FormSG/compare/v6.131.0...v6.132.0)

> 4 July 2024

- chore: remove nric mask toggle if nricmask is false [`#7472`](https://github.com/opengovsg/FormSG/pull/7472)
- fix(deps): bump type-fest from 4.20.1 to 4.21.0 in /shared [`#7468`](https://github.com/opengovsg/FormSG/pull/7468)
- fix(deps): bump @babel/runtime from 7.24.1 to 7.24.7 [`#7466`](https://github.com/opengovsg/FormSG/pull/7466)
- chore(deps-dev): bump prettier from 3.2.5 to 3.3.2 [`#7465`](https://github.com/opengovsg/FormSG/pull/7465)
- chore(deps-dev): bump @types/compression from 1.7.2 to 1.7.5 [`#7464`](https://github.com/opengovsg/FormSG/pull/7464)
- feat(i18n): replace hardcoded text in PublicFormSubmitButton [`#7427`](https://github.com/opengovsg/FormSG/pull/7427)
- fix(deps): bump validator and @types/validator [`#7440`](https://github.com/opengovsg/FormSG/pull/7440)
- fix(encrypt-submission): add missing ndi response fields [`#7425`](https://github.com/opengovsg/FormSG/pull/7425)
- build: merge release v6.131.0 to develop [`#7460`](https://github.com/opengovsg/FormSG/pull/7460)
- build: release v6.131.0 [`#7459`](https://github.com/opengovsg/FormSG/pull/7459)
- chore: bump version to v6.132.0 [`82da6ac`](https://github.com/opengovsg/FormSG/commit/82da6acb265f9ddfbcaac07f2475c9418b633976)

#### [v6.131.0](https://github.com/opengovsg/FormSG/compare/v6.130.1...v6.131.0)

> 1 July 2024

- fix: update husky commit hook status msg [`#7458`](https://github.com/opengovsg/FormSG/pull/7458)
- build: merge release v6.130.1 to develop [`#7455`](https://github.com/opengovsg/FormSG/pull/7455)
- fix(attachment): convoy separation (#7449) [`#7451`](https://github.com/opengovsg/FormSG/pull/7451)
- chore(deps-dev): bump @types/lodash from 4.17.5 to 4.17.6 in /shared [`#7452`](https://github.com/opengovsg/FormSG/pull/7452)
- build: merge release v6.130.0 to develop [`#7447`](https://github.com/opengovsg/FormSG/pull/7447)
- feat(admin-form): support nric masking [`#7388`](https://github.com/opengovsg/FormSG/pull/7388)
- chore: replace outdated esrv id link [`#7438`](https://github.com/opengovsg/FormSG/pull/7438)
- chore: add minor changes to sample form submission api [`#7442`](https://github.com/opengovsg/FormSG/pull/7442)
- fix: silence aws-sdk deprecation warnings [`#7445`](https://github.com/opengovsg/FormSG/pull/7445)
- fix: move link to constants file, move out helper text as own component [`b549278`](https://github.com/opengovsg/FormSG/commit/b549278906a6960879066760c574340119cc7832)
- chore: bump version to v6.131.0 [`ef1599b`](https://github.com/opengovsg/FormSG/commit/ef1599b9e4dc236994dbff7b7c1c04b15770d6a1)
- fix: remove memo from low cost component [`10b037d`](https://github.com/opengovsg/FormSG/commit/10b037d707f096591ebbd1bdaba90ecc9da7175f)

#### [v6.130.1](https://github.com/opengovsg/FormSG/compare/v6.130.0...v6.130.1)

> 27 June 2024

- fix(attachment): convoy separation [`#7449`](https://github.com/opengovsg/FormSG/pull/7449)
- build: release v6.130.0 [`#7441`](https://github.com/opengovsg/FormSG/pull/7441)
- chore: bump version to v6.130.1 [`f1acaf0`](https://github.com/opengovsg/FormSG/commit/f1acaf068c3bf9a579c76021674c9c59212958bb)

#### [v6.130.0](https://github.com/opengovsg/FormSG/compare/v6.129.0...v6.130.0)

> 26 June 2024

- feat: update to platform flag [`#7437`](https://github.com/opengovsg/FormSG/pull/7437)
- feat(mrf): multiple static emails [`#7433`](https://github.com/opengovsg/FormSG/pull/7433)
- build: merge release v6.129.0 to develop [`#7434`](https://github.com/opengovsg/FormSG/pull/7434)
- chore(deps-dev): bump axios-mock-adapter from 1.21.4 to 1.22.0 [`#7435`](https://github.com/opengovsg/FormSG/pull/7435)
- build: release v6.129.0 [`#7432`](https://github.com/opengovsg/FormSG/pull/7432)
- chore: bump version to v6.130.0 [`295ed77`](https://github.com/opengovsg/FormSG/commit/295ed7717a904ef19b32531e0f2e7dfcc919fa87)

#### [v6.129.0](https://github.com/opengovsg/FormSG/compare/v6.128.0...v6.129.0)

> 24 June 2024

- build: merge release v6.128.0 into develop [`#7430`](https://github.com/opengovsg/FormSG/pull/7430)
- chore: update dockerfile casing [`#7429`](https://github.com/opengovsg/FormSG/pull/7429)
- chore: update form creation modal wording [`#7421`](https://github.com/opengovsg/FormSG/pull/7421)
- fix(deps): bump express-session and @types/express-session [`#7407`](https://github.com/opengovsg/FormSG/pull/7407)
- fix: add default values for postman env variables to docker compose [`#7424`](https://github.com/opengovsg/FormSG/pull/7424)
- fix: email notifications with wrong submission id [`#7418`](https://github.com/opengovsg/FormSG/pull/7418)
- build: release v6.128.0 [`#7419`](https://github.com/opengovsg/FormSG/pull/7419)
- fix: fix issue where email notifs for storage forms have wrong submission id [`66b27ab`](https://github.com/opengovsg/FormSG/commit/66b27abcc08e7b71a10c80989e9626f963d4601c)
- chore: bump version to v6.129.0 [`061dc4f`](https://github.com/opengovsg/FormSG/commit/061dc4fa0b106300764268f1b5f0671de75a7213)

#### [v6.128.0](https://github.com/opengovsg/FormSG/compare/v6.127.1...v6.128.0)

> 20 June 2024

- fix(btn): form admin not fully resolved when retrieved from FormService [`#7420`](https://github.com/opengovsg/FormSG/pull/7420)
- feat(btn): frm 1717 mop flow to postman [`#7342`](https://github.com/opengovsg/FormSG/pull/7342)
- build: merge release v6.127.1 to develop [`#7416`](https://github.com/opengovsg/FormSG/pull/7416)
- fix(deps): bump libphonenumber-js from 1.11.3 to 1.11.4 in /shared [`#7415`](https://github.com/opengovsg/FormSG/pull/7415)
- hotfix: dupe form fail [`#7414`](https://github.com/opengovsg/FormSG/pull/7414)
- chore: bump version to v6.128.0 [`8f91bf0`](https://github.com/opengovsg/FormSG/commit/8f91bf0cbe541487bc9cd2775dd4c3c135b13f70)

#### [v6.127.1](https://github.com/opengovsg/FormSG/compare/v6.127.0...v6.127.1)

> 19 June 2024

- build: release v6.127.0 [`#7413`](https://github.com/opengovsg/FormSG/pull/7413)
- fix: fix issue where duplicating forms fails [`a66cebf`](https://github.com/opengovsg/FormSG/commit/a66cebf8528675c5153ce9c57fe53bb3e0026fdd)

#### [v6.127.0](https://github.com/opengovsg/FormSG/compare/v6.126.0...v6.127.0)

> 19 June 2024

- feat: email &lt;&gt; storage mode parity [`#7350`](https://github.com/opengovsg/FormSG/pull/7350)
- chore: expose sgid temp route [`#7410`](https://github.com/opengovsg/FormSG/pull/7410)
- chore(myinfo): update date to 28 jun [`#7409`](https://github.com/opengovsg/FormSG/pull/7409)
- fix(payment): add joi validation on POST body for payment onboarding [`#7405`](https://github.com/opengovsg/FormSG/pull/7405)
- fix(deps): bump winston from 3.8.2 to 3.13.0 [`#7406`](https://github.com/opengovsg/FormSG/pull/7406)
- fix(deps): bump nodemailer and @types/nodemailer [`#7404`](https://github.com/opengovsg/FormSG/pull/7404)
- build: merge release v6.126.0 to develop [`#7403`](https://github.com/opengovsg/FormSG/pull/7403)
- build: release v6.126.0 [`#7397`](https://github.com/opengovsg/FormSG/pull/7397)
- chore(deps-dev): bump @types/jwk-to-pem from 2.0.1 to 2.0.3 [`#7400`](https://github.com/opengovsg/FormSG/pull/7400)
- feat: email &lt;&gt; storage mode parity (#7350) [`#2264`](https://github.com/opengovsg/FormSG/issues/2264)
- chore: bump version to v6.127.0 [`cba2477`](https://github.com/opengovsg/FormSG/commit/cba2477cd464a3a1899d26d1e1df2b7051701b51)

#### [v6.126.0](https://github.com/opengovsg/FormSG/compare/v6.125.0...v6.126.0)

> 18 June 2024

- revert: "chore(deps-dev): bump braces from 3.0.2 to 3.0.3 in /serverless/virus-scanner" [`#7398`](https://github.com/opengovsg/FormSG/pull/7398)
- build: merge release v6.125.0 to develop [`#7396`](https://github.com/opengovsg/FormSG/pull/7396)
- chore(deps-dev): bump stripe-event-types from 2.3.0 to 3.1.0 [`#7330`](https://github.com/opengovsg/FormSG/pull/7330)
- fix: fix 4xx submission after stripe disconnect [`#7391`](https://github.com/opengovsg/FormSG/pull/7391)
- chore: remove mention of data collation tool on landing and email settings results page [`#7390`](https://github.com/opengovsg/FormSG/pull/7390)
- chore(deps-dev): bump braces from 3.0.2 to 3.0.3 in /serverless/virus-scanner [`#7394`](https://github.com/opengovsg/FormSG/pull/7394)
- fix(deps): bump type-fest from 4.20.0 to 4.20.1 in /shared [`#7393`](https://github.com/opengovsg/FormSG/pull/7393)
- feat: conditionally render sex based on timezone [`#7376`](https://github.com/opengovsg/FormSG/pull/7376)
- build: release v6.125.0 [`#7389`](https://github.com/opengovsg/FormSG/pull/7389)
- chore: bump version to v6.126.0 [`a8b0d5d`](https://github.com/opengovsg/FormSG/commit/a8b0d5d261d5a367962337183c007096c6524680)

#### [v6.125.0](https://github.com/opengovsg/FormSG/compare/v6.124.1...v6.125.0)

> 13 June 2024

- test(mrf): add cases for sendMRFWorkflowStepEmail [`#7386`](https://github.com/opengovsg/FormSG/pull/7386)
- feat(mrf): add response id to email title [`#7380`](https://github.com/opengovsg/FormSG/pull/7380)
- chore(deps-dev): bump prettier from 3.3.1 to 3.3.2 in /shared [`#7385`](https://github.com/opengovsg/FormSG/pull/7385)
- chore(deps): bump braces from 3.0.2 to 3.0.3 in /react-email-preview [`#7382`](https://github.com/opengovsg/FormSG/pull/7382)
- chore(deps-dev): bump braces from 3.0.2 to 3.0.3 in /shared [`#7381`](https://github.com/opengovsg/FormSG/pull/7381)
- chore: update vulnerable deps [`#7335`](https://github.com/opengovsg/FormSG/pull/7335)
- chore: add team recommendation [`#7377`](https://github.com/opengovsg/FormSG/pull/7377)
- fix(deps): bump type-fest from 4.19.0 to 4.20.0 in /shared [`#7374`](https://github.com/opengovsg/FormSG/pull/7374)
- chore(deps-dev): bump @types/lodash from 4.17.4 to 4.17.5 in /shared [`#7373`](https://github.com/opengovsg/FormSG/pull/7373)
- build: merge release 6.124.1 into develop [`#7371`](https://github.com/opengovsg/FormSG/pull/7371)
- fix: check for truthiness of fieldname in receiver [`#7370`](https://github.com/opengovsg/FormSG/pull/7370)
- build: merge release v6.124.0 into develop [`#7369`](https://github.com/opengovsg/FormSG/pull/7369)
- chore: bump version to v6.125.0 [`756fb88`](https://github.com/opengovsg/FormSG/commit/756fb88671cf5ba22fb28475eea44a06f3c6f79d)

#### [v6.124.1](https://github.com/opengovsg/FormSG/compare/v6.124.0...v6.124.1)

> 7 June 2024

- build: release v6.124.0 [`#7368`](https://github.com/opengovsg/FormSG/pull/7368)
- chore: bump version to v6.124.1 [`08eba07`](https://github.com/opengovsg/FormSG/commit/08eba07169a64e1ba5f42589c05345d32ad91a98)
- check for truthiness of fieldname in receiver [`429e1e9`](https://github.com/opengovsg/FormSG/commit/429e1e9a073da23cc7f329fae11ac4e0f1b7c66c)

#### [v6.124.0](https://github.com/opengovsg/FormSG/compare/v6.123.0...v6.124.0)

> 6 June 2024

- fix(submission): capture split error [`#7360`](https://github.com/opengovsg/FormSG/pull/7360)
- chore: remove unused deps [`#7336`](https://github.com/opengovsg/FormSG/pull/7336)
- fix(deps): bump libphonenumber-js from 1.11.2 to 1.11.3 in /shared [`#7367`](https://github.com/opengovsg/FormSG/pull/7367)
- chore(deps-dev): bump prettier from 3.3.0 to 3.3.1 in /shared [`#7366`](https://github.com/opengovsg/FormSG/pull/7366)
- feat(i18n): replace hardcoded text in login features [`#7344`](https://github.com/opengovsg/FormSG/pull/7344)
- feat(mockpass): enable admin login using mockpass locally [`#7359`](https://github.com/opengovsg/FormSG/pull/7359)
- build: merge release back to develop [`#7364`](https://github.com/opengovsg/FormSG/pull/7364)
- build: release v6.123.0 [`#7362`](https://github.com/opengovsg/FormSG/pull/7362)
- chore: bump version to v6.124.0 [`4780df0`](https://github.com/opengovsg/FormSG/commit/4780df0955386a21037b3efdaf29f9596bd072ce)

#### [v6.123.0](https://github.com/opengovsg/FormSG/compare/v6.122.0...v6.123.0)

> 5 June 2024

- revert: "feat: allow wildcard domains for domain-restricted email fields" [`#7363`](https://github.com/opengovsg/FormSG/pull/7363)
- fix(deps): bump type-fest from 4.18.3 to 4.19.0 in /shared [`#7361`](https://github.com/opengovsg/FormSG/pull/7361)
- chore(payments): remove payment flags checks from payment controller [`#7354`](https://github.com/opengovsg/FormSG/pull/7354)
- chore(deps-dev): bump prettier from 3.2.5 to 3.3.0 in /shared [`#7357`](https://github.com/opengovsg/FormSG/pull/7357)
- fix(husky): add execution permission to .husky files [`#7356`](https://github.com/opengovsg/FormSG/pull/7356)
- feat: allow wildcard domains for domain-restricted email fields [`#7086`](https://github.com/opengovsg/FormSG/pull/7086)
- feat: replace secrets-check with git-secrets [`#7353`](https://github.com/opengovsg/FormSG/pull/7353)
- build: merge release v6.122.0 into develop [`#7352`](https://github.com/opengovsg/FormSG/pull/7352)
- build: release v6.122.0 [`#7351`](https://github.com/opengovsg/FormSG/pull/7351)
- chore: bump version to v6.123.0 [`d436640`](https://github.com/opengovsg/FormSG/commit/d436640bee5d64fe7ac6c5174dce8d34a611b5fd)

#### [v6.122.0](https://github.com/opengovsg/FormSG/compare/v6.121.0...v6.122.0)

> 29 May 2024

- docs(onboarding): touch up onboarding docs, update nvmrc [`#7348`](https://github.com/opengovsg/FormSG/pull/7348)
- chore: regenerate correct package-lock [`#7349`](https://github.com/opengovsg/FormSG/pull/7349)
- fix(deps): bump libphonenumber-js from 1.11.1 to 1.11.2 in /shared [`#7347`](https://github.com/opengovsg/FormSG/pull/7347)
- fix(deps): bump type-fest from 4.18.2 to 4.18.3 in /shared [`#7346`](https://github.com/opengovsg/FormSG/pull/7346)
- chore(mrf): update copy questions -&gt; fields [`#7341`](https://github.com/opengovsg/FormSG/pull/7341)
- chore: Security upgrade react-email from 2.1.2 to 2.1.3 [`#7340`](https://github.com/opengovsg/FormSG/pull/7340)
- chore(deps-dev): bump @types/lodash from 4.17.1 to 4.17.4 in /shared [`#7337`](https://github.com/opengovsg/FormSG/pull/7337)
- build(deps-dev): bump immer from 8.0.1 to 9.0.21 in /frontend [`#7289`](https://github.com/opengovsg/FormSG/pull/7289)
- feat: upgrade prettier to v3 [`#7278`](https://github.com/opengovsg/FormSG/pull/7278)
- chore(deps-dev): bump @types/lodash from 4.17.3 to 4.17.4 in /shared [`#7334`](https://github.com/opengovsg/FormSG/pull/7334)
- chore(deps-dev): bump @types/lodash from 4.17.1 to 4.17.3 in /shared [`#7332`](https://github.com/opengovsg/FormSG/pull/7332)
- feat(i18n): stub public-facing locales [`#7288`](https://github.com/opengovsg/FormSG/pull/7288)
- chore(deps-dev): bump ts-jest from 29.0.5 to 29.1.2 [`#7329`](https://github.com/opengovsg/FormSG/pull/7329)
- fix(deps): bump express-rate-limit from 6.7.0 to 7.2.0 [`#7164`](https://github.com/opengovsg/FormSG/pull/7164)
- feat: update eslint packages to stable latest versions [`#7277`](https://github.com/opengovsg/FormSG/pull/7277)
- chore: remove unused jwt-decode package [`#7202`](https://github.com/opengovsg/FormSG/pull/7202)
- fix: storybook folder to use base dir [`#7328`](https://github.com/opengovsg/FormSG/pull/7328)
- build: merge v6.121.0 into develop [`#7327`](https://github.com/opengovsg/FormSG/pull/7327)
- build: release v6.121.0 [`#7326`](https://github.com/opengovsg/FormSG/pull/7326)
- chore: bump version to v6.122.0 [`d48e974`](https://github.com/opengovsg/FormSG/commit/d48e974189cc565c02df2955811dbb2402753d26)

#### [v6.121.0](https://github.com/opengovsg/FormSG/compare/v6.120.0...v6.121.0)

> 14 May 2024

- fix(mrf): input transformation types for decrypting radio others [`#7325`](https://github.com/opengovsg/FormSG/pull/7325)
- fix(mrf): attachment equality validation [`#7324`](https://github.com/opengovsg/FormSG/pull/7324)
- fix(deps): bump validator from 13.11.0 to 13.12.0 in /shared [`#7323`](https://github.com/opengovsg/FormSG/pull/7323)
- fix(deps): bump zod from 3.23.6 to 3.23.8 in /shared [`#7322`](https://github.com/opengovsg/FormSG/pull/7322)
- build: merge v6.120.0 into develop  [`#7321`](https://github.com/opengovsg/FormSG/pull/7321)
- build: release v6.120.0 [`#7320`](https://github.com/opengovsg/FormSG/pull/7320)
- chore: bump version to v6.121.0 [`5defbe6`](https://github.com/opengovsg/FormSG/commit/5defbe6c6a6a8ccbf702478d10bbc52217cab851)

#### [v6.120.0](https://github.com/opengovsg/FormSG/compare/v6.119.1...v6.120.0)

> 8 May 2024

- fix: added validation for empty attachments [`#7318`](https://github.com/opengovsg/FormSG/pull/7318)
- fix(deps): bump libphonenumber-js from 1.11.0 to 1.11.1 in /shared [`#7319`](https://github.com/opengovsg/FormSG/pull/7319)
- build: merge v6.119.1 into develop [`#7315`](https://github.com/opengovsg/FormSG/pull/7315)
- fix(deps): bump type-fest from 4.18.1 to 4.18.2 in /shared [`#7317`](https://github.com/opengovsg/FormSG/pull/7317)
- fix(deps): bump libphonenumber-js from 1.10.62 to 1.11.0 in /shared [`#7316`](https://github.com/opengovsg/FormSG/pull/7316)
- fix: remove attachment integrity validation [`#7314`](https://github.com/opengovsg/FormSG/pull/7314)
- build: merge v6.119.0 into develop [`#7313`](https://github.com/opengovsg/FormSG/pull/7313)
- fix(deps): bump libphonenumber-js from 1.10.61 to 1.10.62 in /shared [`#7312`](https://github.com/opengovsg/FormSG/pull/7312)
- chore(deps-dev): bump @types/lodash from 4.17.0 to 4.17.1 in /shared [`#7311`](https://github.com/opengovsg/FormSG/pull/7311)
- fix(deps): bump zod from 3.23.5 to 3.23.6 in /shared [`#7310`](https://github.com/opengovsg/FormSG/pull/7310)
- chore: bump version to v6.120.0 [`94e5fdf`](https://github.com/opengovsg/FormSG/commit/94e5fdf05b8abb02947ffa86a0677349c442a634)

#### [v6.119.1](https://github.com/opengovsg/FormSG/compare/v6.119.0...v6.119.1)

> 6 May 2024

- * fix(deps): bump zod from 3.23.4 to 3.23.5 in /shared (#7301) [`#7309`](https://github.com/opengovsg/FormSG/pull/7309)
- chore: bump version to 6.119.1 [`01b3ff0`](https://github.com/opengovsg/FormSG/commit/01b3ff07fc1eb4ab14af8543fe3c1e893efe8c73)
- fix: remove attachment integrity validation [`79408a9`](https://github.com/opengovsg/FormSG/commit/79408a9c845d39b9c4b583e34d2db587a65dc9ff)

#### [v6.119.0](https://github.com/opengovsg/FormSG/compare/v6.118.0...v6.119.0)

> 5 May 2024

- build: merge release v6.118 to develop [`#7306`](https://github.com/opengovsg/FormSG/pull/7306)
- fix(mrf): attachment v2 [`#7281`](https://github.com/opengovsg/FormSG/pull/7281)
- fix(deps): bump ejs from 3.1.8 to 3.1.10 [`#7304`](https://github.com/opengovsg/FormSG/pull/7304)
- fix(deps): bump type-fest from 4.18.0 to 4.18.1 in /shared [`#7303`](https://github.com/opengovsg/FormSG/pull/7303)
- fix(deps): bump zod from 3.23.4 to 3.23.5 in /shared [`#7301`](https://github.com/opengovsg/FormSG/pull/7301)
- chore: bump version to v6.118.0 [`#7300`](https://github.com/opengovsg/FormSG/pull/7300)
- chore: bump version to v6.119.0 [`91a38bf`](https://github.com/opengovsg/FormSG/commit/91a38bf30c4b91f764a7f33e1c3721a8329bb5cf)

#### [v6.118.0](https://github.com/opengovsg/FormSG/compare/v6.117.0...v6.118.0)

> 30 April 2024

- fix(btn): use different growthbook api [`#7299`](https://github.com/opengovsg/FormSG/pull/7299)
- fix(payments): allow 0 cents [`#7298`](https://github.com/opengovsg/FormSG/pull/7298)
- fix(deps): bump type-fest from 4.17.0 to 4.18.0 in /shared [`#7297`](https://github.com/opengovsg/FormSG/pull/7297)
- fix: update chromium version [`#7294`](https://github.com/opengovsg/FormSG/pull/7294)
- feat(btn): phase 2 - add growthbook toggle to control adding twilio creds [`#7290`](https://github.com/opengovsg/FormSG/pull/7290)
- feat(payments): add min global payment limit override [`#7291`](https://github.com/opengovsg/FormSG/pull/7291)
- fix: add localhost domain into cors, used by attachment uploads [`#7280`](https://github.com/opengovsg/FormSG/pull/7280)
- fix(deps): bump type-fest from 4.16.0 to 4.17.0 in /shared [`#7287`](https://github.com/opengovsg/FormSG/pull/7287)
- chore: reduce output, check gh login auth status only if not logged in [`#7282`](https://github.com/opengovsg/FormSG/pull/7282)
- build: merge release v6.117.0 into develop [`#7284`](https://github.com/opengovsg/FormSG/pull/7284)
- build: release v6.117.0 [`#7266`](https://github.com/opengovsg/FormSG/pull/7266)
- fix(deps): bump zod from 3.23.0 to 3.23.4 in /shared [`#7283`](https://github.com/opengovsg/FormSG/pull/7283)
- chore: bump version to v6.118.0 [`6f415b1`](https://github.com/opengovsg/FormSG/commit/6f415b1be388afb78d7d7ae25e3c0cd779c9b6a4)

#### [v6.117.0](https://github.com/opengovsg/FormSG/compare/v6.116.0...v6.117.0)

> 23 April 2024

- feat(i18n): add common strings for translation [`#7256`](https://github.com/opengovsg/FormSG/pull/7256)
- fix(btn): remove admin sms toggle check [`#7275`](https://github.com/opengovsg/FormSG/pull/7275)
- feat: update localstack docker image [`#7271`](https://github.com/opengovsg/FormSG/pull/7271)
- fix: remove phantom fields [`#7276`](https://github.com/opengovsg/FormSG/pull/7276)
- chore: allow pip to install packages globally [`#7259`](https://github.com/opengovsg/FormSG/pull/7259)
- fix(deps): bump type-fest from 4.15.0 to 4.16.0 in /shared [`#7274`](https://github.com/opengovsg/FormSG/pull/7274)
- fix(deps): bump zod from 3.22.5 to 3.23.0 in /shared [`#7273`](https://github.com/opengovsg/FormSG/pull/7273)
- fix(deps): bump libphonenumber-js from 1.10.60 to 1.10.61 in /shared [`#7272`](https://github.com/opengovsg/FormSG/pull/7272)
- chore: add missing packages in package-lock [`#7270`](https://github.com/opengovsg/FormSG/pull/7270)
- build: release v6.116.0 to develop [`#7269`](https://github.com/opengovsg/FormSG/pull/7269)
- build: merge release v6.116.0 to develop [`#7263`](https://github.com/opengovsg/FormSG/pull/7263)
- feat(btn): sms removal and announcment [`#7257`](https://github.com/opengovsg/FormSG/pull/7257)
- fix(deps): bump zod from 3.22.4 to 3.22.5 in /shared [`#7261`](https://github.com/opengovsg/FormSG/pull/7261)
- chore: update chromium to latest published version [`#7258`](https://github.com/opengovsg/FormSG/pull/7258)
- chore(dockerfile): bump chromium version to work with alpine-3.19 [`#7255`](https://github.com/opengovsg/FormSG/pull/7255)
- chore(deps): bump tar from 6.1.11 to 6.2.1 in /serverless/virus-scanner [`#7253`](https://github.com/opengovsg/FormSG/pull/7253)
- fix(deps): bump tar from 6.2.0 to 6.2.1 [`#7254`](https://github.com/opengovsg/FormSG/pull/7254)
- chore: refactor to move endpage block to generic folder [`#7248`](https://github.com/opengovsg/FormSG/pull/7248)
- build: release v6.116.0 [`#7251`](https://github.com/opengovsg/FormSG/pull/7251)
- chore: reverting package-lock changes [`040b962`](https://github.com/opengovsg/FormSG/commit/040b96284ea317de22d9de6cf872fd4116f24c51)
- chore: bump version to v6.117.0 [`6eb4aca`](https://github.com/opengovsg/FormSG/commit/6eb4aca28514e3286c23c0834f9962de291a7fbc)

#### [v6.116.0](https://github.com/opengovsg/FormSG/compare/v6.115.1...v6.116.0)

> 8 April 2024

- chore: update chromium to latest published version [`#7252`](https://github.com/opengovsg/FormSG/pull/7252)
- fix(deps): bump libphonenumber-js from 1.10.59 to 1.10.60 in /shared [`#7250`](https://github.com/opengovsg/FormSG/pull/7250)
- build: merge release v6.115.1 back to develop [`#7249`](https://github.com/opengovsg/FormSG/pull/7249)
- chore: upgrade docker base node image to 3.19 [`#7053`](https://github.com/opengovsg/FormSG/pull/7053)
- fix(mrf): webhook be validation [`#7247`](https://github.com/opengovsg/FormSG/pull/7247)
- chore: move react-dev-inspector to frontend/package.json [`#7245`](https://github.com/opengovsg/FormSG/pull/7245)
- refactor: add exhaustive checks, use answerArray for arrays [`#7244`](https://github.com/opengovsg/FormSG/pull/7244)
- fix(deps): bump type-fest from 4.14.0 to 4.15.0 in /shared [`#7243`](https://github.com/opengovsg/FormSG/pull/7243)
- chore: bump version to v6.116.0 [`31e1a33`](https://github.com/opengovsg/FormSG/commit/31e1a33c96d76b69c492f5212bc48a3dabe054af)

#### [v6.115.1](https://github.com/opengovsg/FormSG/compare/v6.115.0...v6.115.1)

> 5 April 2024

- * chore(deps-dev): bump @types/express from 4.17.17 to 4.17.21 (#7233) [`#7241`](https://github.com/opengovsg/FormSG/pull/7241)
- fix: add check to block webhooks updates on mrf [`71ab0c5`](https://github.com/opengovsg/FormSG/commit/71ab0c592c15de5fddbffc9970a424af7a31d4ab)
- chore: bump version to 6.115.1 [`7d127b2`](https://github.com/opengovsg/FormSG/commit/7d127b2e8353a8a282acabe1c309cefb1e750f9c)

#### [v6.115.0](https://github.com/opengovsg/FormSG/compare/v6.114.1...v6.115.0)

> 3 April 2024

- fix: correct date validation for disabled fields [`#7240`](https://github.com/opengovsg/FormSG/pull/7240)
- build: merge release v6.114.1 back to develop [`#7228`](https://github.com/opengovsg/FormSG/pull/7228)
- chore(mrf): add announcement content [`#7229`](https://github.com/opengovsg/FormSG/pull/7229)
- chore(mrf): remove flags [`#7230`](https://github.com/opengovsg/FormSG/pull/7230)
- fix(mrf): workflow email UI cleanup [`#7215`](https://github.com/opengovsg/FormSG/pull/7215)
- fix: add secret key input mask [`#7227`](https://github.com/opengovsg/FormSG/pull/7227)
- fix: correcting submission button bug for MRF [`#7232`](https://github.com/opengovsg/FormSG/pull/7232)
- fix(mrf): handling for incorrect submission secret key in url query params [`#7219`](https://github.com/opengovsg/FormSG/pull/7219)
- chore(deps-dev): bump @types/json-stringify-safe from 5.0.0 to 5.0.3 [`#7235`](https://github.com/opengovsg/FormSG/pull/7235)
- fix(deps): bump nan from 2.17.0 to 2.19.0 [`#7212`](https://github.com/opengovsg/FormSG/pull/7212)
- chore(deps-dev): bump @types/express from 4.17.17 to 4.17.21 [`#7233`](https://github.com/opengovsg/FormSG/pull/7233)
- chore: bump version to v6.115.0 [`8f02ef7`](https://github.com/opengovsg/FormSG/commit/8f02ef7e50f709ecb1b7ab55f1dfc867e41c6662)

#### [v6.114.1](https://github.com/opengovsg/FormSG/compare/v6.114.0...v6.114.1)

> 3 April 2024

- build: release v6.114.0 [`#7226`](https://github.com/opengovsg/FormSG/pull/7226)
- chore: bump version to 6.114.1 [`c1c7ac2`](https://github.com/opengovsg/FormSG/commit/c1c7ac29e6bd8e2c3ab80b2fde22f84b778f1b4f)
- fix: correcting submission button bug for MRF [`96628aa`](https://github.com/opengovsg/FormSG/commit/96628aa3b4dd5abae00b429486139431a8b3bf05)

#### [v6.114.0](https://github.com/opengovsg/FormSG/compare/v6.113.0...v6.114.0)

> 2 April 2024

- fix: prefill myinfo dropdown field options when faking sample submission data [`#7225`](https://github.com/opengovsg/FormSG/pull/7225)
- feat(mrf): attachments [`#7181`](https://github.com/opengovsg/FormSG/pull/7181)
- fix(mrf): design review add workflow page [`#7218`](https://github.com/opengovsg/FormSG/pull/7218)
- fix(mrf): skip verifying OTP signatures on decryption for export [`#7192`](https://github.com/opengovsg/FormSG/pull/7192)
- chore: update mrf copy on create-page [`#7217`](https://github.com/opengovsg/FormSG/pull/7217)
- refactor: move override code closer to other overrides [`#7216`](https://github.com/opengovsg/FormSG/pull/7216)
- fix(mrf): remove any response limits for MRF [`#7214`](https://github.com/opengovsg/FormSG/pull/7214)
- chore(mrf): prevent form activation if email confirmation is present [`#7201`](https://github.com/opengovsg/FormSG/pull/7201)
- fix(deps): bump mongodb-memory-server-core from 9.1.6 to 9.1.7 [`#7211`](https://github.com/opengovsg/FormSG/pull/7211)
- fix(deps): bump aws-sdk from 2.1354.0 to 2.1585.0 [`#7209`](https://github.com/opengovsg/FormSG/pull/7209)
- fix(deps): bump neverthrow from 6.0.0 to 6.1.0 [`#7208`](https://github.com/opengovsg/FormSG/pull/7208)
- chore(deps-dev): bump @babel/core from 7.23.9 to 7.24.3 [`#7206`](https://github.com/opengovsg/FormSG/pull/7206)
- fix(deps): bump @babel/runtime from 7.22.3 to 7.24.1 [`#7207`](https://github.com/opengovsg/FormSG/pull/7207)
- fix(deps): bump libphonenumber-js from 1.10.49 to 1.10.59 [`#7204`](https://github.com/opengovsg/FormSG/pull/7204)
- fix(deps): bump http-status-codes from 2.2.0 to 2.3.0 [`#7203`](https://github.com/opengovsg/FormSG/pull/7203)
- chore(deps-dev): bump eslint-plugin-playwright from 0.12.0 to 1.5.4 [`#7189`](https://github.com/opengovsg/FormSG/pull/7189)
- feat: Disabling MRF for Forms with SingPass [`#7200`](https://github.com/opengovsg/FormSG/pull/7200)
- fix(deps): bump express from 4.18.2 to 4.19.2 [`#7199`](https://github.com/opengovsg/FormSG/pull/7199)
- chore(deps-dev): bump express from 4.18.2 to 4.19.2 in /frontend [`#7198`](https://github.com/opengovsg/FormSG/pull/7198)
- fix(deps): bump libphonenumber-js from 1.10.58 to 1.10.59 in /shared [`#7195`](https://github.com/opengovsg/FormSG/pull/7195)
- feat(mrf): backend validation for field locking [`#7143`](https://github.com/opengovsg/FormSG/pull/7143)
- chore: switch advertising for checkpoint to mrf [`#7191`](https://github.com/opengovsg/FormSG/pull/7191)
- feat: disabling submit another response button (MRF) [`#7186`](https://github.com/opengovsg/FormSG/pull/7186)
- chore: remove unused deps #2 [`#7150`](https://github.com/opengovsg/FormSG/pull/7150)
- fix(deps): bump type-fest from 4.13.1 to 4.14.0 in /shared [`#7190`](https://github.com/opengovsg/FormSG/pull/7190)
- chore(deps-dev): bump rimraf from 4.4.0 to 5.0.5 [`#7173`](https://github.com/opengovsg/FormSG/pull/7173)
- build: merge release v6.113.0 back to develop [`#7149`](https://github.com/opengovsg/FormSG/pull/7149)
- feat: disabling response limit toggle for MRF [`#7180`](https://github.com/opengovsg/FormSG/pull/7180)
- revert: "chore(deps-dev): bump jest-mock-axios from 4.7.2 to 4.7.3" [`#7179`](https://github.com/opengovsg/FormSG/pull/7179)
- chore(deps): Upgrade bson from 5.4.0 to 5.5.1 [`#7152`](https://github.com/opengovsg/FormSG/pull/7152)
- fix(deps): bump type-fest from 4.8.3 to 4.13.1 in /shared [`#7178`](https://github.com/opengovsg/FormSG/pull/7178)
- chore(deps-dev): bump @types/convict from 6.1.1 to 6.1.6 [`#7176`](https://github.com/opengovsg/FormSG/pull/7176)
- fix(deps): bump celebrate from 15.0.1 to 15.0.3 [`#7175`](https://github.com/opengovsg/FormSG/pull/7175)
- fix(deps): bump zod from 3.22.3 to 3.22.4 [`#7174`](https://github.com/opengovsg/FormSG/pull/7174)
- chore(deps-dev): bump ts-node from 10.9.1 to 10.9.2 [`#7172`](https://github.com/opengovsg/FormSG/pull/7172)
- fix: remove number and decimal scrolling [`#7171`](https://github.com/opengovsg/FormSG/pull/7171)
- fix(deps): bump libphonenumber-js from 1.10.52 to 1.10.58 in /shared [`#7168`](https://github.com/opengovsg/FormSG/pull/7168)
- chore(deps-dev): bump @types/lodash from 4.14.202 to 4.17.0 in /shared [`#7169`](https://github.com/opengovsg/FormSG/pull/7169)
- chore(deps-dev): bump @types/uuid from 9.0.0 to 9.0.8 [`#7165`](https://github.com/opengovsg/FormSG/pull/7165)
- chore(deps-dev): bump @types/cookie-parser from 1.4.3 to 1.4.7 [`#7163`](https://github.com/opengovsg/FormSG/pull/7163)
- fix(deps): bump @faker-js/faker from 8.0.2 to 8.4.1 [`#7161`](https://github.com/opengovsg/FormSG/pull/7161)
- chore(deps-dev): bump @opengovsg/mockpass from 4.0.8 to 4.1.0 [`#7160`](https://github.com/opengovsg/FormSG/pull/7160)
- chore(deps-dev): bump @types/html-escaper from 3.0.0 to 3.0.2 [`#7159`](https://github.com/opengovsg/FormSG/pull/7159)
- fix(deps): bump ts-essentials from 9.3.1 to 9.4.1 [`#7158`](https://github.com/opengovsg/FormSG/pull/7158)
- chore(deps-dev): bump @types/busboy from 1.5.0 to 1.5.3 [`#7157`](https://github.com/opengovsg/FormSG/pull/7157)
- chore(deps-dev): bump jest-mock-axios from 4.7.2 to 4.7.3 [`#7154`](https://github.com/opengovsg/FormSG/pull/7154)
- fix(deps): bump the npm_and_yarn group group with 2 updates [`#7151`](https://github.com/opengovsg/FormSG/pull/7151)
- chore(deps): bump fast-xml-parser, @aws-sdk/client-secrets-manager and @aws-sdk/client-ssm in /functions/form-payment-reconciliation [`#6490`](https://github.com/opengovsg/FormSG/pull/6490)
- build: release v6.113.0 [`#7148`](https://github.com/opengovsg/FormSG/pull/7148)
- chore: bump version to v6.114.0 [`993e31e`](https://github.com/opengovsg/FormSG/commit/993e31eabdcd9884933cab15d9fd46acc8705aec)

#### [v6.113.0](https://github.com/opengovsg/FormSG/compare/v6.112.0...v6.113.0)

> 19 March 2024

- chore: package cleanup [`#7141`](https://github.com/opengovsg/FormSG/pull/7141)
- refactor(logic): consolidate logic functions into shared [`#7136`](https://github.com/opengovsg/FormSG/pull/7136)
- chore: Security upgrade nodemailer from 6.9.1 to 6.9.9 [`#7057`](https://github.com/opengovsg/FormSG/pull/7057)
- chore(dd): link source code to dd [`#7120`](https://github.com/opengovsg/FormSG/pull/7120)
- fix(deps): bump follow-redirects from 1.15.4 to 1.15.6 [`#7139`](https://github.com/opengovsg/FormSG/pull/7139)
- build(deps): bump follow-redirects from 1.15.4 to 1.15.6 in /frontend [`#7138`](https://github.com/opengovsg/FormSG/pull/7138)
- build(deps): bump follow-redirects from 1.15.4 to 1.15.6 in /serverless/virus-scanner [`#7137`](https://github.com/opengovsg/FormSG/pull/7137)
- refactor(i18n): modularize and shard by feature [`#7134`](https://github.com/opengovsg/FormSG/pull/7134)
- chore: file download duration from S3 [`#7135`](https://github.com/opengovsg/FormSG/pull/7135)
- fix(virus-scanner): rework error logging in pino [`#7128`](https://github.com/opengovsg/FormSG/pull/7128)
- chore: add logs for virus scanning duration [`#7129`](https://github.com/opengovsg/FormSG/pull/7129)
- fix(deps): bump jose from 4.14.4 to 4.15.5 [`#7130`](https://github.com/opengovsg/FormSG/pull/7130)
- build: merge release v6.112.0 into develop [`#7127`](https://github.com/opengovsg/FormSG/pull/7127)
- build: release v6.112.0 [`#7126`](https://github.com/opengovsg/FormSG/pull/7126)
- chore: bump version to v6.113.0 [`50ff75b`](https://github.com/opengovsg/FormSG/commit/50ff75be48273526825cc596931b94c88be41fc2)

#### [v6.112.0](https://github.com/opengovsg/FormSG/compare/v6.111.0...v6.112.0)

> 6 March 2024

- fix: add wogaa config into .env [`#7125`](https://github.com/opengovsg/FormSG/pull/7125)
- feat(tracking): wogaa tracking [`#7123`](https://github.com/opengovsg/FormSG/pull/7123)
- chore(deps-dev): bump json5 from 1.0.1 to 1.0.2 [`#7119`](https://github.com/opengovsg/FormSG/pull/7119)
- build: merge v6.111.0 back into develop  [`#7118`](https://github.com/opengovsg/FormSG/pull/7118)
- build: release v6.111.0 [`#7117`](https://github.com/opengovsg/FormSG/pull/7117)
- chore: bump version to v6.112.0 [`a6438f9`](https://github.com/opengovsg/FormSG/commit/a6438f99d72df0f760fb026a81feb45ef09dabe1)

#### [v6.111.0](https://github.com/opengovsg/FormSG/compare/v6.110.0...v6.111.0)

> 4 March 2024

- feat(fe): update copy, copy btn [`#7116`](https://github.com/opengovsg/FormSG/pull/7116)
- feat(virus-scanner): allow endpoint to be specified [`#7114`](https://github.com/opengovsg/FormSG/pull/7114)
- chore: remove Anguilla from country listing [`#7108`](https://github.com/opengovsg/FormSG/pull/7108)
- chore(vscode): update code actions value options [`#7113`](https://github.com/opengovsg/FormSG/pull/7113)
- feat(mrf): disable unsupported features [`#7106`](https://github.com/opengovsg/FormSG/pull/7106)
- fix: correct alignment issues in preview mode [`#7109`](https://github.com/opengovsg/FormSG/pull/7109)
- chore(OSS): add FerretDB migration instructions [`#7107`](https://github.com/opengovsg/FormSG/pull/7107)
- build: merge v6.110.0 back into develop [`#7105`](https://github.com/opengovsg/FormSG/pull/7105)
- build: release v6.110.0 [`#7104`](https://github.com/opengovsg/FormSG/pull/7104)
- chore: bump version to v6.111.0 [`d71e1bf`](https://github.com/opengovsg/FormSG/commit/d71e1bf707c8bd10d16266dc49d04979fb2cdfec)

#### [v6.110.0](https://github.com/opengovsg/FormSG/compare/v6.109.0...v6.110.0)

> 21 February 2024

- feat(mrf): retain workflow through a submission lifetime [`#7087`](https://github.com/opengovsg/FormSG/pull/7087)
- feat(config): allow R2 bucket URLs [`#7097`](https://github.com/opengovsg/FormSG/pull/7097)
- chore(deps): update ip package [`#7098`](https://github.com/opengovsg/FormSG/pull/7098)
- feat(mrf): frontend field locking [`#7091`](https://github.com/opengovsg/FormSG/pull/7091)
- build(deps-dev): bump ip from 1.1.8 to 1.1.9 in /frontend [`#7102`](https://github.com/opengovsg/FormSG/pull/7102)
- build(deps): bump ip from 2.0.0 to 2.0.1 in /serverless/virus-scanner [`#7101`](https://github.com/opengovsg/FormSG/pull/7101)
- build(deps): bump ip from 2.0.0 to 2.0.1 in /scripts/20230317_whitespace_issue [`#7100`](https://github.com/opengovsg/FormSG/pull/7100)
- fix(deps): bump ip from 1.1.8 to 1.1.9 [`#7099`](https://github.com/opengovsg/FormSG/pull/7099)
- feat: payments thank you page preview and edit mode [`#6969`](https://github.com/opengovsg/FormSG/pull/6969)
- fix(mrf): use undefined as default for response display [`#7095`](https://github.com/opengovsg/FormSG/pull/7095)
- feat(mrf): dynamic routing [`#7078`](https://github.com/opengovsg/FormSG/pull/7078)
- chore(deps-dev): bump semver from 5.7.1 to 5.7.2 [`#7090`](https://github.com/opengovsg/FormSG/pull/7090)
- chore(deps): fix synk vulnerabilities [`#7089`](https://github.com/opengovsg/FormSG/pull/7089)
- build: merge release v6.109.0 into develop  [`#7085`](https://github.com/opengovsg/FormSG/pull/7085)
- chore(dev): update README with clearer virus-scanner install instructions [`#7083`](https://github.com/opengovsg/FormSG/pull/7083)
- build: release v6.109.0 [`#7081`](https://github.com/opengovsg/FormSG/pull/7081)
- chore: bump version to v6.110.0 [`102cef3`](https://github.com/opengovsg/FormSG/commit/102cef33d7ae37e95c1b9f93f51712156cef1384)

#### [v6.109.0](https://github.com/opengovsg/FormSG/compare/v6.108.0...v6.109.0)

> 14 February 2024

- revert: "chore(dev): add virus scanner npm install to root install command" [`#7082`](https://github.com/opengovsg/FormSG/pull/7082)
- chore: add payments by product backend validation [`#7077`](https://github.com/opengovsg/FormSG/pull/7077)
- chore: upgrade mongodb server core to 9.1.6 [`#7052`](https://github.com/opengovsg/FormSG/pull/7052)
- feat(mrf): workflow builder [`#7072`](https://github.com/opengovsg/FormSG/pull/7072)
- chore(dev): add virus scanner npm install to root install command [`#7069`](https://github.com/opengovsg/FormSG/pull/7069)
- feat: update payments thank you page header [`#7020`](https://github.com/opengovsg/FormSG/pull/7020)
- feat: encryption boundary shift in preview mode [`#7071`](https://github.com/opengovsg/FormSG/pull/7071)
- build: merge release v6.108.0 into develop [`#7068`](https://github.com/opengovsg/FormSG/pull/7068)
- build: release v6.108.0 [`#7067`](https://github.com/opengovsg/FormSG/pull/7067)
- chore: bump version to v6.109.0 [`d01ac17`](https://github.com/opengovsg/FormSG/commit/d01ac17b57d34194538e8c4c242c315597c482dc)

#### [v6.108.0](https://github.com/opengovsg/FormSG/compare/v6.107.0...v6.108.0)

> 6 February 2024

- feat(payment): webhook with charge information [`#7058`](https://github.com/opengovsg/FormSG/pull/7058)
- build: merge release v6.107.0 into develop [`#7064`](https://github.com/opengovsg/FormSG/pull/7064)
- build: release v6.107.0 [`#7063`](https://github.com/opengovsg/FormSG/pull/7063)
- chore: bump version to v6.108.0 [`6fb5f4b`](https://github.com/opengovsg/FormSG/commit/6fb5f4bab18df0897dd589d28107fbae8ac15c6b)

#### [v6.107.0](https://github.com/opengovsg/FormSG/compare/v6.106.0...v6.107.0)

> 5 February 2024

- feat: add Not Applicable to MyInfo occupations list [`#7032`](https://github.com/opengovsg/FormSG/pull/7032)
- chore: sync frontend package version with root [`#7061`](https://github.com/opengovsg/FormSG/pull/7061)
- chore: update readme for installing virus-scanner packages [`#7062`](https://github.com/opengovsg/FormSG/pull/7062)
- fix: recaptcha cn [`#7059`](https://github.com/opengovsg/FormSG/pull/7059)
- build: merge release v6.106.0 into develop [`#7060`](https://github.com/opengovsg/FormSG/pull/7060)
- build: release v6.106.0 [`#7055`](https://github.com/opengovsg/FormSG/pull/7055)
- chore: bump version to v6.107.0 [`5b490e0`](https://github.com/opengovsg/FormSG/commit/5b490e0e1c5741a7c46e2e37f0ec39e8700ba4b0)

#### [v6.106.0](https://github.com/opengovsg/FormSG/compare/v6.105.0...v6.106.0)

> 31 January 2024

- build: release v6.105.0 [`#7054`](https://github.com/opengovsg/FormSG/pull/7054)
- build: merge release v6.104.0 into develop  [`#7051`](https://github.com/opengovsg/FormSG/pull/7051)
- build: merge release v6.103.0 into develop [`#7041`](https://github.com/opengovsg/FormSG/pull/7041)
- feat(scripts): save multi-language forms report to tsv files [`#7027`](https://github.com/opengovsg/FormSG/pull/7027)
- chore: bump version to v6.106.0 [`8768ba2`](https://github.com/opengovsg/FormSG/commit/8768ba293bb4295bd69c48ab3db4ec2f3374dfd4)

#### [v6.105.0](https://github.com/opengovsg/FormSG/compare/v6.104.0...v6.105.0)

> 30 January 2024

- build: release v6.104.0 [`#7050`](https://github.com/opengovsg/FormSG/pull/7050)
- chore: update pp and tou [`a9c1ec5`](https://github.com/opengovsg/FormSG/commit/a9c1ec5321a18e42a14e7cccf7c7461d8ffd7325)
- chore: bump version to 6.105.0 [`71c15d0`](https://github.com/opengovsg/FormSG/commit/71c15d0edefa8654544464246c97469bb3595dae)

#### [v6.104.0](https://github.com/opengovsg/FormSG/compare/v6.103.0...v6.104.0)

> 30 January 2024

- chore: credits update [`#7042`](https://github.com/opengovsg/FormSG/pull/7042)
- build: release v6.103.0 [`#7040`](https://github.com/opengovsg/FormSG/pull/7040)
- chore: bump version to 6.104.0 [`54ce533`](https://github.com/opengovsg/FormSG/commit/54ce5336c0b2ad69d8c68766647a2455f9fc4316)
- chore: update banner for TOU [`9547227`](https://github.com/opengovsg/FormSG/commit/95472277ce76427dc64eac7977170643c0264762)

#### [v6.103.0](https://github.com/opengovsg/FormSG/compare/v6.102.0...v6.103.0)

> 24 January 2024

- build: merge release v6.102.0 into develop  [`#7039`](https://github.com/opengovsg/FormSG/pull/7039)
- fix: add patch to feed default ValidationOptions on table shorttext [`#7029`](https://github.com/opengovsg/FormSG/pull/7029)
- build: merge release v6.102.0 into develop [`#7028`](https://github.com/opengovsg/FormSG/pull/7028)
- chore: update architecture docs [`#7033`](https://github.com/opengovsg/FormSG/pull/7033)
- build: release v6.102.0 [`#7023`](https://github.com/opengovsg/FormSG/pull/7023)
- chore: bump version to v6.103.0 [`edf5b4f`](https://github.com/opengovsg/FormSG/commit/edf5b4fc958ec98a195bffe7afdd70b27679c1e4)

#### [v6.102.0](https://github.com/opengovsg/FormSG/compare/v6.101.0...v6.102.0)

> 15 January 2024

- fix: force mongodb connection to direct on localdev [`#7022`](https://github.com/opengovsg/FormSG/pull/7022)
- build: merge release v6.101.0 into develop [`#7019`](https://github.com/opengovsg/FormSG/pull/7019)
- build: release v6.101.0 [`#7013`](https://github.com/opengovsg/FormSG/pull/7013)
- fix(deps): bump follow-redirects from 1.15.2 to 1.15.4 [`#7011`](https://github.com/opengovsg/FormSG/pull/7011)
- build(deps): bump follow-redirects from 1.15.1 to 1.15.4 in /serverless/virus-scanner [`#7010`](https://github.com/opengovsg/FormSG/pull/7010)
- build(deps): bump follow-redirects from 1.15.2 to 1.15.4 in /frontend [`#7012`](https://github.com/opengovsg/FormSG/pull/7012)
- build: merge release 6.100.0 into develop [`#7009`](https://github.com/opengovsg/FormSG/pull/7009)
- feat(deps): update mongoose to 6 [`#6832`](https://github.com/opengovsg/FormSG/pull/6832)
- build: merge v6.99.0 into develop [`#7007`](https://github.com/opengovsg/FormSG/pull/7007)
- fix: update package-lock.json [`0a277d3`](https://github.com/opengovsg/FormSG/commit/0a277d32596ed8e4bdc743c2190dd97ba8ae55bb)
- chore: upgrade myinfo-gov-client and axios [`a51cb8c`](https://github.com/opengovsg/FormSG/commit/a51cb8cfb240c8ad8c1dfec42f1c55f93a9d2e9c)
- chore: bump version to v6.102.0 [`f0dccf3`](https://github.com/opengovsg/FormSG/commit/f0dccf347309b60884dd0b4fd1091170cbbad416)

#### [v6.101.0](https://github.com/opengovsg/FormSG/compare/v6.100.0...v6.101.0)

> 9 January 2024

- build: release 6.100.0 [`#7008`](https://github.com/opengovsg/FormSG/pull/7008)
- chore: remove non encryption boundary fallback [`c2b1a33`](https://github.com/opengovsg/FormSG/commit/c2b1a33b90c2b06f1ce07722f7c9865a749b48c5)
- chore: bump version to 6.101.0 [`53bfb98`](https://github.com/opengovsg/FormSG/commit/53bfb98136a12abf5a3815805910ffb44f647b44)
- chore: upgrade myinfo-gov-client and axios [`8f1c7e0`](https://github.com/opengovsg/FormSG/commit/8f1c7e063de73a2528afce2f369b19ec640976db)

#### [v6.100.0](https://github.com/opengovsg/FormSG/compare/v6.99.0...v6.100.0)

> 9 January 2024

- build: release v6.99.0 [`#7006`](https://github.com/opengovsg/FormSG/pull/7006)
- chore: remove old encrypt submission route [`02aacc2`](https://github.com/opengovsg/FormSG/commit/02aacc24a47d310dbc9aba51b69481ba41c2680c)
- chore: remove non encryption boundary fallback on frontend [`a1972f4`](https://github.com/opengovsg/FormSG/commit/a1972f4dd0106a0147be827e9fed0de57c84efe5)
- chore: remove feature flags [`0da0f61`](https://github.com/opengovsg/FormSG/commit/0da0f6143f32d9e33a9fcccda9900d031243fb97)

#### [v6.99.0](https://github.com/opengovsg/FormSG/compare/v6.98.0...v6.99.0)

> 8 January 2024

- chore: add advertising for Checkpoint [`#7005`](https://github.com/opengovsg/FormSG/pull/7005)
- chore(deps): update libphonenumber-js package [`#6904`](https://github.com/opengovsg/FormSG/pull/6904)
- fix(mrf): loading checkbox response, ui fixes [`#6997`](https://github.com/opengovsg/FormSG/pull/6997)
- fix: move polyfills to separate file [`#6998`](https://github.com/opengovsg/FormSG/pull/6998)
- fix: add polyfill for Object.FromEntries [`#6996`](https://github.com/opengovsg/FormSG/pull/6996)
- build: merge release v6.98.0 into develop [`#6995`](https://github.com/opengovsg/FormSG/pull/6995)
- build: release v6.98.0 [`#6994`](https://github.com/opengovsg/FormSG/pull/6994)
- chore: bump version to v6.98.0 [`614d3a1`](https://github.com/opengovsg/FormSG/commit/614d3a1af0640525a9b0b66116230d1113431c2f)
- chore: bump version to v6.99.0 [`30cc270`](https://github.com/opengovsg/FormSG/commit/30cc270dc51adaead44a3446e19f642cf0280288)

#### [v6.98.0](https://github.com/opengovsg/FormSG/compare/v6.97.0...v6.98.0)

> 3 January 2024

- fix(mrf): individual response page [`#6992`](https://github.com/opengovsg/FormSG/pull/6992)
- feat(mrf): add static workflow routing [`#6968`](https://github.com/opengovsg/FormSG/pull/6968)
- fix(deps): [Snyk] Security upgrade axios from 1.6.2 to 1.6.3 [`#6983`](https://github.com/opengovsg/FormSG/pull/6983)
- build: merge release v6.97.0 into develop [`#6990`](https://github.com/opengovsg/FormSG/pull/6990)
- fix: formendpage missing context provider [`#6989`](https://github.com/opengovsg/FormSG/pull/6989)
- build: release v6.97.0 [`#6988`](https://github.com/opengovsg/FormSG/pull/6988)
- chore: bump version to v6.98.0 [`1b380ac`](https://github.com/opengovsg/FormSG/commit/1b380acb8d96c2d768e38da6e56a4e692dc366a2)

#### [v6.97.0](https://github.com/opengovsg/FormSG/compare/v6.96.0...v6.97.0)

> 2 January 2024

- fix(mrf): form duplication with MRF [`#6985`](https://github.com/opengovsg/FormSG/pull/6985)
- fix: payments thank you page [`#6975`](https://github.com/opengovsg/FormSG/pull/6975)
- build: merge v6.96.0 into develop  [`#6974`](https://github.com/opengovsg/FormSG/pull/6974)
- build: release v6.96.0 [`#6972`](https://github.com/opengovsg/FormSG/pull/6972)
- chore: bump version to v6.97.0 [`a59d430`](https://github.com/opengovsg/FormSG/commit/a59d430d4da406447390a4d3fe8e915af63d3473)

#### [v6.96.0](https://github.com/opengovsg/FormSG/compare/v6.95.0...v6.96.0)

> 21 December 2023

- revert: "feat: Payments thank you page" [`#6973`](https://github.com/opengovsg/FormSG/pull/6973)
- feat: multi-respondent forms [`#6960`](https://github.com/opengovsg/FormSG/pull/6960)
- feat: Payments thank you page [`#6961`](https://github.com/opengovsg/FormSG/pull/6961)
- fix(deps): bump libphonenumber-js from 1.10.51 to 1.10.52 in /shared [`#6963`](https://github.com/opengovsg/FormSG/pull/6963)
- build: merge v6.95.0 into develop [`#6957`](https://github.com/opengovsg/FormSG/pull/6957)
- chore: use responses instead of results [`#6922`](https://github.com/opengovsg/FormSG/pull/6922)
- build: release v6.95.0 [`#6956`](https://github.com/opengovsg/FormSG/pull/6956)
- chore: bump version to v6.96.0 [`b0cdd4e`](https://github.com/opengovsg/FormSG/commit/b0cdd4ef3d34be8acae79a8e3411c34ef1b06afe)

#### [v6.95.0](https://github.com/opengovsg/FormSG/compare/v6.94.0...v6.95.0)

> 11 December 2023

- fix: show error toast if error is not a network error [`#6950`](https://github.com/opengovsg/FormSG/pull/6950)
- fix: fix attachment file size check differences between FE and BE [`#6955`](https://github.com/opengovsg/FormSG/pull/6955)
- build(deps): [Snyk] Security upgrade @opengovsg/formsg-sdk from 0.10.0 to 0.11.0 [`#6951`](https://github.com/opengovsg/FormSG/pull/6951)
- build: merge release v6.94.0 into develop [`#6954`](https://github.com/opengovsg/FormSG/pull/6954)
- build: release v6.94.0 [`#6953`](https://github.com/opengovsg/FormSG/pull/6953)
- chore: bump version to v6.95.0 [`a805a92`](https://github.com/opengovsg/FormSG/commit/a805a92f4ec01c4e00ef8c6498e2a03826cdc5db)

#### [v6.94.0](https://github.com/opengovsg/FormSG/compare/v6.93.0...v6.94.0)

> 7 December 2023

- fix: modified handleStripeEvent to account for missing metadata payload [`#6952`](https://github.com/opengovsg/FormSG/pull/6952)
- fix: remove MyInfo line from Email Mode during form creation [`#6949`](https://github.com/opengovsg/FormSG/pull/6949)
- fix(markdown): handle newlines after indentation groups [`#6941`](https://github.com/opengovsg/FormSG/pull/6941)
- build: merge release v6.93.0 into develop [`#6948`](https://github.com/opengovsg/FormSG/pull/6948)
- build: release v6.93.0 [`#6947`](https://github.com/opengovsg/FormSG/pull/6947)
- chore: bump version to v6.94.0 [`101e4b1`](https://github.com/opengovsg/FormSG/commit/101e4b1952b365861f851a9ffd2b9c38c87f8cbc)

#### [v6.93.0](https://github.com/opengovsg/FormSG/compare/v6.92.0...v6.93.0)

> 6 December 2023

- fix: changed z index of workspacesearchbar [`#6927`](https://github.com/opengovsg/FormSG/pull/6927)
- fix: prevent generation of charts if number of responses exceed limit [`#6937`](https://github.com/opengovsg/FormSG/pull/6937)
- fix(deps): bump type-fest from 4.8.2 to 4.8.3 in /shared [`#6943`](https://github.com/opengovsg/FormSG/pull/6943)
- build: merge release v6.92.0 into develop [`#6934`](https://github.com/opengovsg/FormSG/pull/6934)
- build: release v6.92.0 [`#6932`](https://github.com/opengovsg/FormSG/pull/6932)
- chore: bump version to v6.93.0 [`f7e9dcf`](https://github.com/opengovsg/FormSG/commit/f7e9dcf49f5104815f11ecad6c48d6e71a1e1bf8)

#### [v6.92.0](https://github.com/opengovsg/FormSG/compare/v6.91.1...v6.92.0)

> 28 November 2023

- feat: set secret key input to password type on activation modal [`#6933`](https://github.com/opengovsg/FormSG/pull/6933)
- fix: add myinfo errors to error map for storage-mode submissions [`#6931`](https://github.com/opengovsg/FormSG/pull/6931)
- feat(FE): set secret key input to password type [`#6930`](https://github.com/opengovsg/FormSG/pull/6930)
- feat: add prefills for variable payments [`#6899`](https://github.com/opengovsg/FormSG/pull/6899)
- chore: update package repo for font-wqy-zenhei package [`#6920`](https://github.com/opengovsg/FormSG/pull/6920)
- feat(payments): add paynow payment method [`#6900`](https://github.com/opengovsg/FormSG/pull/6900)
- build: merge Release 6.91.1 into develop [`#6925`](https://github.com/opengovsg/FormSG/pull/6925)
- fix(deps): bump libphonenumber-js from 1.10.48 to 1.10.51 in /shared [`#6926`](https://github.com/opengovsg/FormSG/pull/6926)
- build: release 6.91.1 hotfix [`#6924`](https://github.com/opengovsg/FormSG/pull/6924)
- fix(deps): bump type-fest from 4.8.1 to 4.8.2 in /shared [`#6923`](https://github.com/opengovsg/FormSG/pull/6923)
- chore(deps-dev): bump @types/lodash from 4.14.201 to 4.14.202 in /shared [`#6921`](https://github.com/opengovsg/FormSG/pull/6921)
- build: release v6.91.0 (#6918) [`#6919`](https://github.com/opengovsg/FormSG/pull/6919)
- fix(markdown): refine regex to handle newlines after indentation groups [`#6917`](https://github.com/opengovsg/FormSG/pull/6917)
- fix: omit isVisible property from webhook response [`#6907`](https://github.com/opengovsg/FormSG/pull/6907)
- feat: charts [`#6790`](https://github.com/opengovsg/FormSG/pull/6790)
- build: merge release 6.90.0 to develop [`#6914`](https://github.com/opengovsg/FormSG/pull/6914)
- chore: bump version to v6.92.0 [`28a8b9c`](https://github.com/opengovsg/FormSG/commit/28a8b9ca95f456c0f2c95d22813bf6d2ae1509ed)

#### [v6.91.1](https://github.com/opengovsg/FormSG/compare/v6.91.0...v6.91.1)

> 23 November 2023

- build: release v6.91.0 [`#6918`](https://github.com/opengovsg/FormSG/pull/6918)
- Revert "fix: refine regex to handle newlines after indentation groups" [`10955ed`](https://github.com/opengovsg/FormSG/commit/10955ed7bbac0fcb7872ab0b49be43ba3dd3acb5)
- chore: bump version to 6.91.1 [`e74904b`](https://github.com/opengovsg/FormSG/commit/e74904ba118db029b876590edbdd3d53a04fa6e9)

#### [v6.91.0](https://github.com/opengovsg/FormSG/compare/v6.90.0...v6.91.0)

> 21 November 2023

- fix(markdown): refine regex to handle newlines after indentation groups [`#6917`](https://github.com/opengovsg/FormSG/pull/6917)
- fix: omit isVisible property from webhook response [`#6907`](https://github.com/opengovsg/FormSG/pull/6907)
- feat: charts [`#6790`](https://github.com/opengovsg/FormSG/pull/6790)
- build: merge release 6.90.0 to develop [`#6914`](https://github.com/opengovsg/FormSG/pull/6914)
- build: release v6.90.0 [`#6913`](https://github.com/opengovsg/FormSG/pull/6913)
- chore: bump version to v6.91.0 [`b5a2144`](https://github.com/opengovsg/FormSG/commit/b5a2144403deb886e681499e09a8aca7aaa3baa6)

#### [v6.90.0](https://github.com/opengovsg/FormSG/compare/v6.89.2...v6.90.0)

> 20 November 2023

- chore: drop fallback to encrypt mode entirely [`#6912`](https://github.com/opengovsg/FormSG/pull/6912)
- fix(deps): bump type-fest from 4.7.1 to 4.8.1 in /shared [`#6911`](https://github.com/opengovsg/FormSG/pull/6911)
- build: merge Release 6.89.2 into develop [`#6910`](https://github.com/opengovsg/FormSG/pull/6910)
- chore: Revert remove eb shift frontend feature flags (#6869) [`#6909`](https://github.com/opengovsg/FormSG/pull/6909)
- build: merge release v6.89.1 into develop [`#6905`](https://github.com/opengovsg/FormSG/pull/6905)
- chore: bump version to v6.90.0 [`c03692e`](https://github.com/opengovsg/FormSG/commit/c03692e3d9aa64afa8007dffecfd9871542f4759)

#### [v6.89.2](https://github.com/opengovsg/FormSG/compare/v6.89.0...v6.89.2)

> 17 November 2023

- fix: hotfix v6.89.1 for proper error handling in encrypt-submission middleware [`#6903`](https://github.com/opengovsg/FormSG/pull/6903)
- build: release v6.89.0 [`#6898`](https://github.com/opengovsg/FormSG/pull/6898)
- fix: remove myinfo child from storage mode [`#6901`](https://github.com/opengovsg/FormSG/pull/6901)
- chore: revert commit 6869 [`efab3cf`](https://github.com/opengovsg/FormSG/commit/efab3cf844113573d758b1b2c57147d5d0656a28)
- chore: bump version to 6.89.2 [`1f4e9f7`](https://github.com/opengovsg/FormSG/commit/1f4e9f70cd33ac2f015fb902de5243a4227e4981)
- fix: remove error block [`fb415fc`](https://github.com/opengovsg/FormSG/commit/fb415fcd7189a90056557c242ed98f1dc10e757e)

#### [v6.89.0](https://github.com/opengovsg/FormSG/compare/v6.88.0...v6.89.0)

> 15 November 2023

- fix: add learn more link [`#6897`](https://github.com/opengovsg/FormSG/pull/6897)
- chore: security upgrade axios to 1.6.2 [`#6893`](https://github.com/opengovsg/FormSG/pull/6893)
- feat: myinfo for storage-mode [`#6870`](https://github.com/opengovsg/FormSG/pull/6870)
- feat: announcement modal and what's new for myinfo storage-mode [`#6892`](https://github.com/opengovsg/FormSG/pull/6892)
- chore: remove eb shift frontend feature flags [`#6869`](https://github.com/opengovsg/FormSG/pull/6869)
- chore(deps-dev): bump @types/lodash from 4.14.200 to 4.14.201 in /shared [`#6888`](https://github.com/opengovsg/FormSG/pull/6888)
- chore(deps): bump axios from 1.2.1 to 1.6.0 in /frontend [`#6887`](https://github.com/opengovsg/FormSG/pull/6887)
- fix(deps): bump axios from 1.2.1 to 1.6.0 [`#6886`](https://github.com/opengovsg/FormSG/pull/6886)
- fix(deps): bump type-fest from 4.5.0 to 4.7.1 in /shared [`#6883`](https://github.com/opengovsg/FormSG/pull/6883)
- build: merge release 6.88.0 into develop  [`#6882`](https://github.com/opengovsg/FormSG/pull/6882)
- build: release v6.88.0 [`#6881`](https://github.com/opengovsg/FormSG/pull/6881)
- chore: bump version to v6.89.0 [`1665a48`](https://github.com/opengovsg/FormSG/commit/1665a48b0ff133378c7126d3fedf8f1145f67111)

#### [v6.88.0](https://github.com/opengovsg/FormSG/compare/v6.87.0...v6.88.0)

> 9 November 2023

- chore: add note to update guide to sync with file exts [`#6876`](https://github.com/opengovsg/FormSG/pull/6876)
- fix(datepicker): webkit-related stylings [`#6875`](https://github.com/opengovsg/FormSG/pull/6875)
- build: merge release 6.87.0 into develop [`#6879`](https://github.com/opengovsg/FormSG/pull/6879)
- build: release v6.87.0 [`#6878`](https://github.com/opengovsg/FormSG/pull/6878)
- chore: bump version to v6.88.0 [`352ae5c`](https://github.com/opengovsg/FormSG/commit/352ae5c49ed30d73450364f8b4d6048e21f72ee2)

#### [v6.87.0](https://github.com/opengovsg/FormSG/compare/v6.86.0...v6.87.0)

> 8 November 2023

- fix: encode product name and log error [`#6877`](https://github.com/opengovsg/FormSG/pull/6877)
- fix: format Announcement Modal [`#6868`](https://github.com/opengovsg/FormSG/pull/6868)
- fix: add case for SGID MyInfo when field value is missing [`#6874`](https://github.com/opengovsg/FormSG/pull/6874)
- build: merge release v6.86.0 into develop  [`#6873`](https://github.com/opengovsg/FormSG/pull/6873)
- build: release v6.86.0 [`#6866`](https://github.com/opengovsg/FormSG/pull/6866)
- chore: bump version to v6.87.0 [`5054803`](https://github.com/opengovsg/FormSG/commit/50548038804b03f30ce6d23b4d43b7a8cf7d9620)

#### [v6.86.0](https://github.com/opengovsg/FormSG/compare/v6.85.1...v6.86.0)

> 6 November 2023

- chore: use non-testing branch for font-wqy-zenhei [`#6867`](https://github.com/opengovsg/FormSG/pull/6867)
- chore: update credits and terms of use [`#6865`](https://github.com/opengovsg/FormSG/pull/6865)
- fix: add cloudflareinsights as allowable csp [`#6864`](https://github.com/opengovsg/FormSG/pull/6864)
- feat: optimise submission query [`#6863`](https://github.com/opengovsg/FormSG/pull/6863)
- chore(dockerfile): update mocktwilio to start asap [`#6862`](https://github.com/opengovsg/FormSG/pull/6862)
- fix: only render delete button if owner [`#6837`](https://github.com/opengovsg/FormSG/pull/6837)
- build: merge release v6.85.1 into develop [`#6861`](https://github.com/opengovsg/FormSG/pull/6861)
- fix: hotfix v6.85.1 to prevent creation of SGID_MyInfo storage mode forms [`#6860`](https://github.com/opengovsg/FormSG/pull/6860)
- chore: bump version to v6.86.0 [`1eec9b6`](https://github.com/opengovsg/FormSG/commit/1eec9b63c914b56b7b10adffd03554e07fde0f3a)

#### [v6.85.1](https://github.com/opengovsg/FormSG/compare/v6.85.0...v6.85.1)

> 31 October 2023

- build: release v6.85.0 [`#6857`](https://github.com/opengovsg/FormSG/pull/6857)
- chore: bump version to 6.85.1 [`6b0fbeb`](https://github.com/opengovsg/FormSG/commit/6b0fbeb241a1bafd097d1d38905369c744b6b6b1)
- fix: add validation check for SGID_MyInfo [`c5e6a70`](https://github.com/opengovsg/FormSG/commit/c5e6a70764d5229a36985b363cc4695e49dfad6d)

#### [v6.85.0](https://github.com/opengovsg/FormSG/compare/v6.84.0...v6.85.0)

> 30 October 2023

- fix(workspaces): remove form from collab workspace [`#6843`](https://github.com/opengovsg/FormSG/pull/6843)
- feat(workspaces): folders [`#6856`](https://github.com/opengovsg/FormSG/pull/6856)
- fix: use secret to sign and verify sgid jwt [`#6845`](https://github.com/opengovsg/FormSG/pull/6845)
- fix: conditionally render POCDEX login [`#6850`](https://github.com/opengovsg/FormSG/pull/6850)
- chore(deps-dev): bump browserify-sign from 4.2.1 to 4.2.2 in /frontend [`#6853`](https://github.com/opengovsg/FormSG/pull/6853)
- chore(deps-dev): bump browserify-sign from 4.2.1 to 4.2.2 [`#6851`](https://github.com/opengovsg/FormSG/pull/6851)
- build: merge release v6.84.0 into develop [`#6847`](https://github.com/opengovsg/FormSG/pull/6847)
- build: release v6.84.0 [`#6846`](https://github.com/opengovsg/FormSG/pull/6846)
- chore: bump version to v6.85.0 [`80c1645`](https://github.com/opengovsg/FormSG/commit/80c1645309dfe0df0604d635b21c767f56088f25)

#### [v6.84.0](https://github.com/opengovsg/FormSG/compare/v6.83.0...v6.84.0)

> 26 October 2023

- revert: "feat(workspaces): folders (#6639)" [`#6844`](https://github.com/opengovsg/FormSG/pull/6844)
- fix: mobileno is always editable [`#6841`](https://github.com/opengovsg/FormSG/pull/6841)
- feat(workspaces): folders [`#6639`](https://github.com/opengovsg/FormSG/pull/6639)
- chore(deps-dev): bump @types/lodash from 4.14.197 to 4.14.200 in /shared [`#6833`](https://github.com/opengovsg/FormSG/pull/6833)
- fix(transferownershipmodal): remove linting errors [`#6802`](https://github.com/opengovsg/FormSG/pull/6802)
- feat(login): add large width for lg screen [`#6828`](https://github.com/opengovsg/FormSG/pull/6828)
- fix(deps): bump zod from 3.22.3 to 3.22.4 in /shared [`#6830`](https://github.com/opengovsg/FormSG/pull/6830)
- build: merge release v6.83.0 into develop [`#6824`](https://github.com/opengovsg/FormSG/pull/6824)
- feat: change infobox back to payments [`#6797`](https://github.com/opengovsg/FormSG/pull/6797)
- fix(deps): bump type-fest from 4.4.0 to 4.5.0 in /shared [`#6827`](https://github.com/opengovsg/FormSG/pull/6827)
- chore(deps-dev): bump maildev from from 2.0.5 to 2.1.0 [`#6826`](https://github.com/opengovsg/FormSG/pull/6826)
- fix(deps): bump libphonenumber-js from 1.10.45 to 1.10.48 in /shared [`#6805`](https://github.com/opengovsg/FormSG/pull/6805)
- chore(deps): [Snyk] Upgrade bson from 5.1.0 to 5.4.0 [`#6661`](https://github.com/opengovsg/FormSG/pull/6661)
- chore(deps-dev): bump @babel/traverse from 7.22.5 to 7.23.2 [`#6811`](https://github.com/opengovsg/FormSG/pull/6811)
- build: release v6.83.0 [`#6823`](https://github.com/opengovsg/FormSG/pull/6823)
- chore: bump version to v6.84.0 [`916bf22`](https://github.com/opengovsg/FormSG/commit/916bf229916f774686707b3c46eae55735760314)

#### [v6.83.0](https://github.com/opengovsg/FormSG/compare/v6.82.0...v6.83.0)

> 19 October 2023

- fix(sgid-login): add graceful handling of errors when work email is invalid [`#6819`](https://github.com/opengovsg/FormSG/pull/6819)
- test: fix error message for InvalidFileKeyError [`#6821`](https://github.com/opengovsg/FormSG/pull/6821)
- chore: update serverless package.json [`#6820`](https://github.com/opengovsg/FormSG/pull/6820)
- fix(storybook): build crash, and missing NumberField customVal  [`#6808`](https://github.com/opengovsg/FormSG/pull/6808)
- chore: increase hot lambda to 10 [`#6815`](https://github.com/opengovsg/FormSG/pull/6815)
- feat(sgid-myinfo): add even more sgid myinfo fields [`#6807`](https://github.com/opengovsg/FormSG/pull/6807)
- chore(deps-dev): bump @babel/traverse from 7.22.11 to 7.23.2 in /serverless/virus-scanner [`#6809`](https://github.com/opengovsg/FormSG/pull/6809)
- chore(deps-dev): bump @babel/traverse from 7.20.1 to 7.23.2 in /frontend [`#6810`](https://github.com/opengovsg/FormSG/pull/6810)
- build: merge release 6.82.0 into develop [`#6801`](https://github.com/opengovsg/FormSG/pull/6801)
- feat(sgid-login): general availability and multi-employment [`#6763`](https://github.com/opengovsg/FormSG/pull/6763)
- feat: add more myinfo sgid fields [`#6766`](https://github.com/opengovsg/FormSG/pull/6766)
- build: release v6.82.0 [`#6800`](https://github.com/opengovsg/FormSG/pull/6800)
- chore: bump version to v6.83.0 [`5f1ae2d`](https://github.com/opengovsg/FormSG/commit/5f1ae2dca9f4b4a80ca9bbe1132041b0152314de)

#### [v6.82.0](https://github.com/opengovsg/FormSG/compare/v6.81.0...v6.82.0)

> 16 October 2023

- chore: improve nric/fin error message [`#6796`](https://github.com/opengovsg/FormSG/pull/6796)
- fix(gogov): reset GoGov states in share modal [`#6776`](https://github.com/opengovsg/FormSG/pull/6776)
- fix: add payment data to virus scanner endpoint [`#6789`](https://github.com/opengovsg/FormSG/pull/6789)
- chore: return InvalidFileKeyError if file not found [`#6787`](https://github.com/opengovsg/FormSG/pull/6787)
- feat(virus-scanner): happy path logging [`#6779`](https://github.com/opengovsg/FormSG/pull/6779)
- build: merge release v6.81.0 into develop [`#6780`](https://github.com/opengovsg/FormSG/pull/6780)
- fix(deps): bump type-fest from 4.3.1 to 4.4.0 in /shared [`#6782`](https://github.com/opengovsg/FormSG/pull/6782)
- chore(ci): backend jest config [`#6772`](https://github.com/opengovsg/FormSG/pull/6772)
- build: release v6.81.0 [`#6777`](https://github.com/opengovsg/FormSG/pull/6777)
- chore: bump version to v6.82.0 [`9b23483`](https://github.com/opengovsg/FormSG/commit/9b234831c1eb84b6ffca9b13d10f54a029b43202)

#### [v6.81.0](https://github.com/opengovsg/FormSG/compare/v6.80.0...v6.81.0)

> 5 October 2023

- feat(virus-scanner): frontend orchestration [`#6767`](https://github.com/opengovsg/FormSG/pull/6767)
- feat: add well-known domain [`#6774`](https://github.com/opengovsg/FormSG/pull/6774)
- build: merge release v6.80.0 into develop [`#6775`](https://github.com/opengovsg/FormSG/pull/6775)
- build: release v6.80.0 [`#6773`](https://github.com/opengovsg/FormSG/pull/6773)
- fix(deps): bump zod from 3.22.2 to 3.22.3 in /shared [`#6768`](https://github.com/opengovsg/FormSG/pull/6768)
- fix(deps): bump zod from 3.21.4 to 3.22.3 [`#6769`](https://github.com/opengovsg/FormSG/pull/6769)
- chore: bump version to v6.81.0 [`f059d44`](https://github.com/opengovsg/FormSG/commit/f059d440b4159706f92f7604566ee4a024c41055)

#### [v6.80.0](https://github.com/opengovsg/FormSG/compare/v6.79.0...v6.80.0)

> 4 October 2023

- feat: add index to myinfo child email response [`#6745`](https://github.com/opengovsg/FormSG/pull/6745)
- build: merge v6.79.0 into develop [`#6765`](https://github.com/opengovsg/FormSG/pull/6765)
- feat: add range validation to number field [`#6575`](https://github.com/opengovsg/FormSG/pull/6575)
- fix: missing errors in error mapper [`#6764`](https://github.com/opengovsg/FormSG/pull/6764)
- build: release v6.79.0 [`#6762`](https://github.com/opengovsg/FormSG/pull/6762)
- chore: bump version to v6.80.0 [`7777b7b`](https://github.com/opengovsg/FormSG/commit/7777b7bd0c83ef11175da712666b12c30efd1a95)

#### [v6.79.0](https://github.com/opengovsg/FormSG/compare/v6.78.2...v6.79.0)

> 3 October 2023

- feat: rename NRIC field to NRIC/FIN [`#6759`](https://github.com/opengovsg/FormSG/pull/6759)
- chore: fix snyk vulnerabilities [`#6728`](https://github.com/opengovsg/FormSG/pull/6728)
- chore: update hydrogen alpine [`#6752`](https://github.com/opengovsg/FormSG/pull/6752)
- fix(deps): bump libphonenumber-js from 1.10.43 to 1.10.45 in /shared [`#6753`](https://github.com/opengovsg/FormSG/pull/6753)
- feat(payment): invoice through s3 [`#6733`](https://github.com/opengovsg/FormSG/pull/6733)
- fix: reinstate MyInfo verified field indicator for MyInfo child DOB [`#6751`](https://github.com/opengovsg/FormSG/pull/6751)
- feat(virus-scanner): download clean file [`#6747`](https://github.com/opengovsg/FormSG/pull/6747)
- fix: rm growthbook legacy streaming prop [`#6744`](https://github.com/opengovsg/FormSG/pull/6744)
- chore: use correct branch for scanner cron job [`#6746`](https://github.com/opengovsg/FormSG/pull/6746)
- revert: "chore: update hydrogen-alpine version (#6720)" [`#6748`](https://github.com/opengovsg/FormSG/pull/6748)
- feat(virus-scanner): invoke lambda to scan file [`#6734`](https://github.com/opengovsg/FormSG/pull/6734)
- fix: redirect to frontend app after myinfo log in (for local dev environment) [`#6743`](https://github.com/opengovsg/FormSG/pull/6743)
- chore: update hydrogen-alpine version [`#6720`](https://github.com/opengovsg/FormSG/pull/6720)
- fix: display error message when myinfo child fields are not filled in [`#6735`](https://github.com/opengovsg/FormSG/pull/6735)
- build: merge v6.78.2 back into develop [`#6742`](https://github.com/opengovsg/FormSG/pull/6742)
- fix: hotfix for 500 errors thrown on email bounce notification endpoint [`#6741`](https://github.com/opengovsg/FormSG/pull/6741)
- build: merge v6.78.1 into develop [`#6738`](https://github.com/opengovsg/FormSG/pull/6738)
- chore: bump version to v6.79.0 [`5ff86cd`](https://github.com/opengovsg/FormSG/commit/5ff86cdb1d281865229de52aa1085c73a2fee426)

#### [v6.78.2](https://github.com/opengovsg/FormSG/compare/v6.78.1...v6.78.2)

> 21 September 2023

- build: release v6.78.0 [`#6736`](https://github.com/opengovsg/FormSG/pull/6736)
- chore: bump version to 6.78.2 [`c15f993`](https://github.com/opengovsg/FormSG/commit/c15f9932295d994a93fc28cc0ee294cd3961972e)
- fix: correctly parse bounce notification commonHeaders.to [`849efad`](https://github.com/opengovsg/FormSG/commit/849efad49a5d7da23239c2c3a8a7275ad8415fa5)

#### [v6.78.1](https://github.com/opengovsg/FormSG/compare/v6.78.0...v6.78.1)

> 20 September 2023

- fix: payment modal header overlaps [`#6737`](https://github.com/opengovsg/FormSG/pull/6737)

#### [v6.78.0](https://github.com/opengovsg/FormSG/compare/v6.77.0...v6.78.0)

> 20 September 2023

- fix(payments): payments response page frontend ui issues [`#6730`](https://github.com/opengovsg/FormSG/pull/6730)
- fix: add check for childname when populating field value [`#6715`](https://github.com/opengovsg/FormSG/pull/6715)
- fix: remove focus from myinfo child field when form is opened [`#6729`](https://github.com/opengovsg/FormSG/pull/6729)
- fix: gogov error handling [`#6714`](https://github.com/opengovsg/FormSG/pull/6714)
- feat: BE endpoint to retrieve presigned URLs [`#6685`](https://github.com/opengovsg/FormSG/pull/6685)
- fix: inconsistent modal close buttons [`#6713`](https://github.com/opengovsg/FormSG/pull/6713)
- fix: admin payment builder design [`#6699`](https://github.com/opengovsg/FormSG/pull/6699)
- feat: improve payment confirmation mailers [`#6704`](https://github.com/opengovsg/FormSG/pull/6704)
- fix: mobile view of unsaved modal [`#6712`](https://github.com/opengovsg/FormSG/pull/6712)
- feat: add logging to check for missing Myinfo field values [`#6694`](https://github.com/opengovsg/FormSG/pull/6694)
- build: merge v6.77.0 into develop [`#6711`](https://github.com/opengovsg/FormSG/pull/6711)
- build: release v6.77.0 [`#6710`](https://github.com/opengovsg/FormSG/pull/6710)
- chore: bump version to v6.78.0 [`f8fa1ec`](https://github.com/opengovsg/FormSG/commit/f8fa1ecbb3a5dfad3735ee01420f27967d174112)

#### [v6.77.0](https://github.com/opengovsg/FormSG/compare/v6.76.1...v6.77.0)

> 12 September 2023

- build: merge v6.76.1 into develop [`#6708`](https://github.com/opengovsg/FormSG/pull/6708)
- feat: soften and fix storage submission validation [`#6696`](https://github.com/opengovsg/FormSG/pull/6696)
- build: release v6.76.1 [`#6702`](https://github.com/opengovsg/FormSG/pull/6702)
- build: merge v6.76.0 into develop [`#6700`](https://github.com/opengovsg/FormSG/pull/6700)
- chore: bump version to v6.77.0 [`6b1b9b2`](https://github.com/opengovsg/FormSG/commit/6b1b9b2ed04e6bd0cdf632c642724c906062b3ac)

#### [v6.76.1](https://github.com/opengovsg/FormSG/compare/v6.76.0...v6.76.1)

> 8 September 2023

- fix: invalid mixed digit input [`#6701`](https://github.com/opengovsg/FormSG/pull/6701)
- build: release v6.76.0 [`#6698`](https://github.com/opengovsg/FormSG/pull/6698)
- chore: bump version to 6.76.1 [`9e88567`](https://github.com/opengovsg/FormSG/commit/9e8856721af4e3a99b6c6fe0e31ac96414a46149)

#### [v6.76.0](https://github.com/opengovsg/FormSG/compare/v6.75.1...v6.76.0)

> 7 September 2023

- fix: remove index from myinfo child question name [`#6697`](https://github.com/opengovsg/FormSG/pull/6697)
- feat: update config for efs uninterrupted availability [`#6691`](https://github.com/opengovsg/FormSG/pull/6691)
- docs(undp): add steps to migrate from mongodb in README [`#6695`](https://github.com/opengovsg/FormSG/pull/6695)
- fix: update Myinfo occupation list [`#6684`](https://github.com/opengovsg/FormSG/pull/6684)
- build: merge v6.75.1 into develop [`#6690`](https://github.com/opengovsg/FormSG/pull/6690)
- * feat: % rollout of new storage submission endpoint (#6665) [`#6688`](https://github.com/opengovsg/FormSG/pull/6688)
- chore: bump version to v6.76.0 [`389d2aa`](https://github.com/opengovsg/FormSG/commit/389d2aa0814798b4b44ff17a373e6c59ca4292dc)

#### [v6.75.1](https://github.com/opengovsg/FormSG/compare/v6.75.0...v6.75.1)

> 4 September 2023

- fix: payments params in new storage submission endpoint [`#6689`](https://github.com/opengovsg/FormSG/pull/6689)
- chore: bump version to 6.75.1 [`af06ba3`](https://github.com/opengovsg/FormSG/commit/af06ba371fee38a26f1b27125e382521a0748dbe)

#### [v6.75.0](https://github.com/opengovsg/FormSG/compare/v6.74.1...v6.75.0)

> 4 September 2023

- fix: Find latest successful payment query to sort by completed payment date and constraint query to last 30 days [`#6615`](https://github.com/opengovsg/FormSG/pull/6615)
- feat: payment security account email check [`#6604`](https://github.com/opengovsg/FormSG/pull/6604)
- feat: % rollout of new storage submission endpoint [`#6665`](https://github.com/opengovsg/FormSG/pull/6665)
- build: merge v6.74.1 into develop  [`#6683`](https://github.com/opengovsg/FormSG/pull/6683)
- build: release v6.74.1 [`#6682`](https://github.com/opengovsg/FormSG/pull/6682)
- chore: bump version to v6.75.0 [`6ba6155`](https://github.com/opengovsg/FormSG/commit/6ba61554e3f9c83b27eb1aea8df5ddd241afe852)

#### [v6.74.1](https://github.com/opengovsg/FormSG/compare/v6.74.0...v6.74.1)

> 31 August 2023

- fix: payment quantity modal input inconsistencies [`#6681`](https://github.com/opengovsg/FormSG/pull/6681)
- chore: bump version to 6.74.1 [`1c96e9e`](https://github.com/opengovsg/FormSG/commit/1c96e9ea74c772e8cd45bc6877dfc8b1e41e4832)

#### [v6.74.0](https://github.com/opengovsg/FormSG/compare/v6.73.0...v6.74.0)

> 31 August 2023

- chore: remove dangling comments [`#6676`](https://github.com/opengovsg/FormSG/pull/6676)
- chore(deps): bump mongodb from 5.1.0 to 5.8.0 in /scripts/20230317_whitespace_issue [`#6677`](https://github.com/opengovsg/FormSG/pull/6677)
- fix: platform api v1 - return appropriate status code for MissingUserError [`#6675`](https://github.com/opengovsg/FormSG/pull/6675)
- feat: payment quantity selector [`#6669`](https://github.com/opengovsg/FormSG/pull/6669)
- fix: allow submission when Myinfo child field is hidden by logic [`#6673`](https://github.com/opengovsg/FormSG/pull/6673)
- fix(deps): bump type-fest from 4.3.0 to 4.3.1 in /shared [`#6674`](https://github.com/opengovsg/FormSG/pull/6674)
- fix: Myinfo Child DOB [`#6648`](https://github.com/opengovsg/FormSG/pull/6648)
- fix(deps): bump libphonenumber-js from 1.10.41 to 1.10.43 in /shared [`#6672`](https://github.com/opengovsg/FormSG/pull/6672)
- feat: virus scanner for storage mode submissions [`#6642`](https://github.com/opengovsg/FormSG/pull/6642)
- chore: replace url with updated gogov links [`#6658`](https://github.com/opengovsg/FormSG/pull/6658)
- feat: enable myinfo child vax field [`#6652`](https://github.com/opengovsg/FormSG/pull/6652)
- fix(deps): bump type-fest from 4.2.0 to 4.3.0 in /shared [`#6668`](https://github.com/opengovsg/FormSG/pull/6668)
- build: merge v6.73.0 into develop [`#6659`](https://github.com/opengovsg/FormSG/pull/6659)
- build: release v6.73.0 [`#6657`](https://github.com/opengovsg/FormSG/pull/6657)
- fix: add specific payment descriptions logic for payment types [`#6651`](https://github.com/opengovsg/FormSG/pull/6651)
- chore: bump version to v6.73.0 [`1476fae`](https://github.com/opengovsg/FormSG/commit/1476fae0cd5685dd4fc2e23732f59547a7fb260e)
- chore: bump version to v6.74.0 [`2ce5099`](https://github.com/opengovsg/FormSG/commit/2ce5099f26ba616b516e8b5c0e9e914bbb11f65c)

#### [v6.73.0](https://github.com/opengovsg/FormSG/compare/v6.72.0...v6.73.0)

> 24 August 2023

- fix: failed ensures should block submission [`#6654`](https://github.com/opengovsg/FormSG/pull/6654)
- build: merge v6.72.0 into develop  [`#6650`](https://github.com/opengovsg/FormSG/pull/6650)
- fix: address should be lower case [`#6653`](https://github.com/opengovsg/FormSG/pull/6653)
- build: release v6.72.0 [`#6649`](https://github.com/opengovsg/FormSG/pull/6649)
- chore: bump version to v6.73.0 [`d190a63`](https://github.com/opengovsg/FormSG/commit/d190a63cace7ccd4e757195f85e5b38101eac14a)

#### [v6.72.0](https://github.com/opengovsg/FormSG/compare/v6.71.0...v6.72.0)

> 23 August 2023

- feat: dashboard infobox message for e2ee [`#6647`](https://github.com/opengovsg/FormSG/pull/6647)
- fix: prevent saving empty product items [`#6646`](https://github.com/opengovsg/FormSG/pull/6646)
- feat: ui review changes [`#6637`](https://github.com/opengovsg/FormSG/pull/6637)
- feat: enable ownership transfer of all forms with a single action [`#6087`](https://github.com/opengovsg/FormSG/pull/6087)
- feat: storage submission validation with encryption shift endpoint [`#6595`](https://github.com/opengovsg/FormSG/pull/6595)
- feat: add formId for deprecatedCheck logs [`#6641`](https://github.com/opengovsg/FormSG/pull/6641)
- fix(deps): bump zod from 3.22.1 to 3.22.2 in /shared [`#6643`](https://github.com/opengovsg/FormSG/pull/6643)
- feat: upgrade sgid sdk [`#6584`](https://github.com/opengovsg/FormSG/pull/6584)
- build: merge release v6.71.0 into develop [`#6636`](https://github.com/opengovsg/FormSG/pull/6636)
- build: release v6.71.0 [`#6635`](https://github.com/opengovsg/FormSG/pull/6635)
- chore: bump version to v6.72.0 [`9392c77`](https://github.com/opengovsg/FormSG/commit/9392c77580b4425e6e7cd319b24b081fbc6899e3)

#### [v6.71.0](https://github.com/opengovsg/FormSG/compare/v6.70.0...v6.71.0)

> 17 August 2023

- feat: platform api v1 - get and update webhook settings [`#6608`](https://github.com/opengovsg/FormSG/pull/6608)
- fix: remove space from receipt link email [`#6634`](https://github.com/opengovsg/FormSG/pull/6634)
- feat: display payment products on individual response page and csv download [`#6629`](https://github.com/opengovsg/FormSG/pull/6629)
- fix: default payment type to products [`#6633`](https://github.com/opengovsg/FormSG/pull/6633)
- fix: skip qty validation when multiqty is disabled [`#6624`](https://github.com/opengovsg/FormSG/pull/6624)
- feat: add logging to capture DNS resolution error [`#6631`](https://github.com/opengovsg/FormSG/pull/6631)
- chore: reduce toast duration to 4s [`#6630`](https://github.com/opengovsg/FormSG/pull/6630)
- fix: product item button check for payment is not enabled [`#6625`](https://github.com/opengovsg/FormSG/pull/6625)
- build: merge v6.70.0 into develop [`#6627`](https://github.com/opengovsg/FormSG/pull/6627)
- feat: add datafix script to convert payment_fields_snapshot from an array to an object [`#6628`](https://github.com/opengovsg/FormSG/pull/6628)
- * fix(deps): bump libphonenumber-js from 1.10.38 to 1.10.39 in /shared (#6594) [`#6623`](https://github.com/opengovsg/FormSG/pull/6623)
- fix(deps): bump zod from 3.21.4 to 3.22.1 in /shared [`#6626`](https://github.com/opengovsg/FormSG/pull/6626)
- chore: bump version to v6.71.0 [`62aa237`](https://github.com/opengovsg/FormSG/commit/62aa237270f247b97ce73249617017f046fb43d4)

#### [v6.70.0](https://github.com/opengovsg/FormSG/compare/v6.69.0...v6.70.0)

> 15 August 2023

- fix: supply empty object when snapshot script has not completely migrated [`#6622`](https://github.com/opengovsg/FormSG/pull/6622)
- feat: payment by products [`#6301`](https://github.com/opengovsg/FormSG/pull/6301)
- fix(deps): bump libphonenumber-js from 1.10.40 to 1.10.41 in /shared [`#6616`](https://github.com/opengovsg/FormSG/pull/6616)
- fix(deps): bump libphonenumber-js from 1.10.39 to 1.10.40 in /shared [`#6614`](https://github.com/opengovsg/FormSG/pull/6614)
- chore: Added react dev inspector [`#6611`](https://github.com/opengovsg/FormSG/pull/6611)
- feat: filter out API details from user object [`#6588`](https://github.com/opengovsg/FormSG/pull/6588)
- chore(deps-dev): bump @types/lodash from 4.14.196 to 4.14.197 in /shared [`#6612`](https://github.com/opengovsg/FormSG/pull/6612)
- fix(deps): bump type-fest from 4.1.0 to 4.2.0 in /shared [`#6610`](https://github.com/opengovsg/FormSG/pull/6610)
- fix(deps): bump import-in-the-middle from 1.3.4 to 1.4.2 [`#6609`](https://github.com/opengovsg/FormSG/pull/6609)
- docs: update feature section of README [`#6603`](https://github.com/opengovsg/FormSG/pull/6603)
- fix(deps): bump validator from 13.9.0 to 13.11.0 in /shared [`#6605`](https://github.com/opengovsg/FormSG/pull/6605)
- chore: remove angular deps [`#6602`](https://github.com/opengovsg/FormSG/pull/6602)
- chore: remove customMin and customMax virtuals [`#6596`](https://github.com/opengovsg/FormSG/pull/6596)
- build: merge v6.69.0 into develop [`#6601`](https://github.com/opengovsg/FormSG/pull/6601)
- fix(deps): bump libphonenumber-js from 1.10.38 to 1.10.39 in /shared [`#6594`](https://github.com/opengovsg/FormSG/pull/6594)
- build: release v6.69.0 [`#6600`](https://github.com/opengovsg/FormSG/pull/6600)
- chore: bump version to v6.70.0 [`1b4c82c`](https://github.com/opengovsg/FormSG/commit/1b4c82cd74e82fcc62f696e073323e9a98345431)

#### [v6.69.0](https://github.com/opengovsg/FormSG/compare/v6.68.0...v6.69.0)

> 7 August 2023

- fix: updated payment view to follow colour theme [`#6598`](https://github.com/opengovsg/FormSG/pull/6598)
- feat: toggle issue notification [`#6590`](https://github.com/opengovsg/FormSG/pull/6590)
- feat: BE endpoint to allow storage submissions before encryption [`#6587`](https://github.com/opengovsg/FormSG/pull/6587)
- chore(deps-dev): bump eslint-config-prettier from 8.9.0 to 8.10.0 in /shared [`#6593`](https://github.com/opengovsg/FormSG/pull/6593)
- chore: remove unused toastr dependency for snyk [`#6589`](https://github.com/opengovsg/FormSG/pull/6589)
- feat: add Country/Region field [`#5132`](https://github.com/opengovsg/FormSG/pull/5132)
- feat: payments UI/UX clean up [`#6581`](https://github.com/opengovsg/FormSG/pull/6581)
- feat: remove divider in payments input panel [`#6586`](https://github.com/opengovsg/FormSG/pull/6586)
- fix(deps): bump type-fest from 3.13.0 to 4.1.0 in /shared [`#6579`](https://github.com/opengovsg/FormSG/pull/6579)
- fix(deps): bump libphonenumber-js from 1.10.37 to 1.10.38 in /shared [`#6580`](https://github.com/opengovsg/FormSG/pull/6580)
- ref: remove download receipt URL [`#6577`](https://github.com/opengovsg/FormSG/pull/6577)
- chore(deps-dev): bump eslint-config-prettier from 8.8.0 to 8.9.0 in /shared [`#6576`](https://github.com/opengovsg/FormSG/pull/6576)
- build: merge v6.68.0 into develop [`#6572`](https://github.com/opengovsg/FormSG/pull/6572)
- build: release v6.68.0 [`#6571`](https://github.com/opengovsg/FormSG/pull/6571)
- chore: bump version to v6.69.0 [`096c5e8`](https://github.com/opengovsg/FormSG/commit/096c5e82c8aa665622d3a0e1ddc82e33d9a5ee37)

#### [v6.68.0](https://github.com/opengovsg/FormSG/compare/v6.67.1...v6.68.0)

> 27 July 2023

- chore(deps-dev): bump @types/lodash from 4.14.195 to 4.14.196 in /shared [`#6570`](https://github.com/opengovsg/FormSG/pull/6570)
- feat: rm bot protection for GSIB users [`#6568`](https://github.com/opengovsg/FormSG/pull/6568)
- chore: lint and update commands in README [`#6567`](https://github.com/opengovsg/FormSG/pull/6567)
- feat: MyInfo over sgID (frontend) [`#6447`](https://github.com/opengovsg/FormSG/pull/6447)
- chore: rm redundant type assertion in url validation [`#6566`](https://github.com/opengovsg/FormSG/pull/6566)
- feat: updated uen validator (ref stdnum) and tests cases  [`#6534`](https://github.com/opengovsg/FormSG/pull/6534)
- fix: subtle bugs in MyInfo Child and UI copyedits [`#6562`](https://github.com/opengovsg/FormSG/pull/6562)
- feat: react router params validator for mongo ids [`#6561`](https://github.com/opengovsg/FormSG/pull/6561)
- build: merge v6.67.1 into develop [`#6559`](https://github.com/opengovsg/FormSG/pull/6559)
- build: release v6.67.1 [`#6557`](https://github.com/opengovsg/FormSG/pull/6557)
- fix: github warning about unused import [`#6558`](https://github.com/opengovsg/FormSG/pull/6558)
- chore: bump version to v6.68.0 [`c69b1ce`](https://github.com/opengovsg/FormSG/commit/c69b1ce2a1313e0e49d1b94636af2815dc26e2c3)

#### [v6.67.1](https://github.com/opengovsg/FormSG/compare/v6.67.0...v6.67.1)

> 20 July 2023

- fix: paynow payout being ignored [`#6556`](https://github.com/opengovsg/FormSG/pull/6556)
- build: release v6.67.0 [`#6555`](https://github.com/opengovsg/FormSG/pull/6555)
- chore: bump version to 6.67.1 [`b641094`](https://github.com/opengovsg/FormSG/commit/b641094d40a67a888e3a8ac967a43f9d1732bd49)

#### [v6.67.0](https://github.com/opengovsg/FormSG/compare/v6.66.1...v6.67.0)

> 20 July 2023

- feat: experimental login integration with SGID [`#6552`](https://github.com/opengovsg/FormSG/pull/6552)
- build: merge v6.66.0 into develop [`#6554`](https://github.com/opengovsg/FormSG/pull/6554)
- fix: change instances of invoice to proof of payment [`#6553`](https://github.com/opengovsg/FormSG/pull/6553)
- build: release v6.66.0 [`#6550`](https://github.com/opengovsg/FormSG/pull/6550)
- feat: MyInfo Children compound fields beta [`#6523`](https://github.com/opengovsg/FormSG/pull/6523)
- ci: adjust timeouts for playwright pipe [`#6551`](https://github.com/opengovsg/FormSG/pull/6551)
- fix: use proof-of-payment for payment receipt/invoice [`#6549`](https://github.com/opengovsg/FormSG/pull/6549)
- build(deps-dev): bump word-wrap from 1.2.3 to 1.2.4 in /frontend [`#6548`](https://github.com/opengovsg/FormSG/pull/6548)
- fix(deps): bump word-wrap from 1.2.3 to 1.2.4 [`#6547`](https://github.com/opengovsg/FormSG/pull/6547)
- build(deps): bump winston-cloudwatch to v6.2.0 [`#6545`](https://github.com/opengovsg/FormSG/pull/6545)
- chore: bump version to v6.66.0 [`0233ba8`](https://github.com/opengovsg/FormSG/commit/0233ba8018532d4978d13717fac065f81e2eb515)
- chore: bump version to v6.67.0 [`6ca03c6`](https://github.com/opengovsg/FormSG/commit/6ca03c68cb162a4ae3af01f172425b3305742ae0)

#### [v6.66.1](https://github.com/opengovsg/FormSG/compare/v6.66.0...v6.66.1)

> 18 July 2023

- revert: build(deps): bump winston-cloudwatch version to 6.2.0 [`#6542`](https://github.com/opengovsg/FormSG/pull/6542)
- chore: bump version to v6.66.0 [`b3a9818`](https://github.com/opengovsg/FormSG/commit/b3a9818762e334bc7126c029cdba63156bac85ed)

#### [v6.66.0](https://github.com/opengovsg/FormSG/compare/v6.65.0...v6.66.0)

> 19 July 2023

- fix: use proof-of-payment for payment receipt/invoice [`#6549`](https://github.com/opengovsg/FormSG/pull/6549)
- build(deps-dev): bump word-wrap from 1.2.3 to 1.2.4 in /frontend [`#6548`](https://github.com/opengovsg/FormSG/pull/6548)
- fix(deps): bump word-wrap from 1.2.3 to 1.2.4 [`#6547`](https://github.com/opengovsg/FormSG/pull/6547)
- build(deps): bump winston-cloudwatch to v6.2.0 [`#6545`](https://github.com/opengovsg/FormSG/pull/6545)
- fix(deps): [Snyk] Security upgrade mongoose from 5.13.15 to 5.13.20 [`#6541`](https://github.com/opengovsg/FormSG/pull/6541)
- feat: indicate if GST has been applied to a payment transaction [`#6538`](https://github.com/opengovsg/FormSG/pull/6538)
- chore: reduce max payment limit [`#6543`](https://github.com/opengovsg/FormSG/pull/6543)
- fix: updating csp to fix bypass [`#6535`](https://github.com/opengovsg/FormSG/pull/6535)
- build(deps): bump winston-cloudwatch version to "6.2.0" [`#6542`](https://github.com/opengovsg/FormSG/pull/6542)
- feat: add description to form issue modal [`#6536`](https://github.com/opengovsg/FormSG/pull/6536)
- fix: presub remove additional underscore [`#6533`](https://github.com/opengovsg/FormSG/pull/6533)
- feat: presub-change-icon-to-help [`#6532`](https://github.com/opengovsg/FormSG/pull/6532)
- build: merge v6.65.0 into develop [`#6531`](https://github.com/opengovsg/FormSG/pull/6531)
- build: release v6.65.0 [`#6528`](https://github.com/opengovsg/FormSG/pull/6528)
- fix: add FE validation rule that email domains must be non empty [`#6529`](https://github.com/opengovsg/FormSG/pull/6529)
- chore: bump version to v6.66.0 [`0233ba8`](https://github.com/opengovsg/FormSG/commit/0233ba8018532d4978d13717fac065f81e2eb515)

#### [v6.65.0](https://github.com/opengovsg/FormSG/compare/v6.64.0...v6.65.0)

> 11 July 2023

- fix: issue report icon for mobile [`#6527`](https://github.com/opengovsg/FormSG/pull/6527)
- feat: Create issue feedback UI on public form interface [`#6452`](https://github.com/opengovsg/FormSG/pull/6452)
- chore: variable payments UI review changes [`#6524`](https://github.com/opengovsg/FormSG/pull/6524)
- feat: issue feedback admin page [`#6517`](https://github.com/opengovsg/FormSG/pull/6517)
- feat: issue feedback post api service [`#6492`](https://github.com/opengovsg/FormSG/pull/6492)
- fix: disallow path traversal when proxying static assets [`#6513`](https://github.com/opengovsg/FormSG/pull/6513)
- fix: mishandling stripe callback when user clicks return to form [`#6522`](https://github.com/opengovsg/FormSG/pull/6522)
- feat: migrate payment enablement from toggle to delete button [`#6511`](https://github.com/opengovsg/FormSG/pull/6511)
- fix(deps): bump type-fest from 3.12.0 to 3.13.0 in /shared [`#6521`](https://github.com/opengovsg/FormSG/pull/6521)
- fix(deps): bump protobufjs from 7.1.2 to 7.2.4 [`#6519`](https://github.com/opengovsg/FormSG/pull/6519)
- chore(deps): bump tough-cookie from 4.1.2 to 4.1.3 in /frontend [`#6518`](https://github.com/opengovsg/FormSG/pull/6518)
- feat: create get api for listing and downloading issues [`#6516`](https://github.com/opengovsg/FormSG/pull/6516)
- feat: payment dashboard [`#6504`](https://github.com/opengovsg/FormSG/pull/6504)
- fix: set decompress to false [`#6515`](https://github.com/opengovsg/FormSG/pull/6515)
- refactor: Fix backwards compatibility issues with Turnstile integration [`#6502`](https://github.com/opengovsg/FormSG/pull/6502)
- feat: decouple otp validation and restrict email domain [`#6497`](https://github.com/opengovsg/FormSG/pull/6497)
- build: merge v6.64.0 into develop [`#6512`](https://github.com/opengovsg/FormSG/pull/6512)
- build: release v6.64.0 [`#6509`](https://github.com/opengovsg/FormSG/pull/6509)
- chore: fix typo maxmium -&gt; maximum [`#6510`](https://github.com/opengovsg/FormSG/pull/6510)
- feat: deep link myinfo settings message in builder [`#6503`](https://github.com/opengovsg/FormSG/pull/6503)
- chore: bump version to v6.65.0 [`3ca3ca7`](https://github.com/opengovsg/FormSG/commit/3ca3ca76a7d347953ea5b4153de4575c2f4be3c0)

#### [v6.64.0](https://github.com/opengovsg/FormSG/compare/v6.63.0...v6.64.0)

> 4 July 2023

- build: merge v6.63.0 into develop  [`#6508`](https://github.com/opengovsg/FormSG/pull/6508)
- chore(deps-dev): bump @typescript-eslint/parser from 5.60.1 to 5.61.0 in /shared [`#6506`](https://github.com/opengovsg/FormSG/pull/6506)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.60.1 to 5.61.0 in /shared [`#6505`](https://github.com/opengovsg/FormSG/pull/6505)
- feat: payment variable [`#6463`](https://github.com/opengovsg/FormSG/pull/6463)
- fix: separated captcha and turnstile error tracking [`#6494`](https://github.com/opengovsg/FormSG/pull/6494)
- fix(deps): bump libphonenumber-js from 1.10.36 to 1.10.37 in /shared [`#6496`](https://github.com/opengovsg/FormSG/pull/6496)
- build: release v6.63.0 [`#6493`](https://github.com/opengovsg/FormSG/pull/6493)
- chore: bump version to v6.64.0 [`b3df2df`](https://github.com/opengovsg/FormSG/commit/b3df2df69910e1a44f0a3abb47a7c9b7f37e8d21)

#### [v6.63.0](https://github.com/opengovsg/FormSG/compare/v6.62.0...v6.63.0)

> 28 June 2023

- feat: Declare formIssue schema [`#6476`](https://github.com/opengovsg/FormSG/pull/6476)
- fix: handle and wrap stripe fetches in neverthrow [`#6491`](https://github.com/opengovsg/FormSG/pull/6491)
- feat: Implemented turnstile integration for email and stored submission [`#6483`](https://github.com/opengovsg/FormSG/pull/6483)
- build: merge v6.62.0 into develop [`#6486`](https://github.com/opengovsg/FormSG/pull/6486)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.60.0 to 5.60.1 in /shared [`#6487`](https://github.com/opengovsg/FormSG/pull/6487)
- chore(deps-dev): bump @typescript-eslint/parser from 5.60.0 to 5.60.1 in /shared [`#6488`](https://github.com/opengovsg/FormSG/pull/6488)
- build: release v6.62.0 [`#6484`](https://github.com/opengovsg/FormSG/pull/6484)
- chore: bump version to v6.63.0 [`b474dc7`](https://github.com/opengovsg/FormSG/commit/b474dc76f426ddbb101ba73c50f16e507b51a437)

#### [v6.62.0](https://github.com/opengovsg/FormSG/compare/v6.61.1...v6.62.0)

> 26 June 2023

- fix: admin feedback capturing wrong local storage value [`#6485`](https://github.com/opengovsg/FormSG/pull/6485)
- fix: escape form title in payment invoice's html content [`#6482`](https://github.com/opengovsg/FormSG/pull/6482)
- feat: admin feedback modal [`#6465`](https://github.com/opengovsg/FormSG/pull/6465)
- fix: potential html script injection [`#6481`](https://github.com/opengovsg/FormSG/pull/6481)
- build: merge v6.61.1 into develop  [`#6480`](https://github.com/opengovsg/FormSG/pull/6480)
- chore: delete deprecated angular routes [`#6442`](https://github.com/opengovsg/FormSG/pull/6442)
- chore: update issue feedback mail html [`#6478`](https://github.com/opengovsg/FormSG/pull/6478)
- build: merge v6.61.0 into develop [`#6477`](https://github.com/opengovsg/FormSG/pull/6477)
- fix: account for undefined response code when tracking webhook dd stats [`#6475`](https://github.com/opengovsg/FormSG/pull/6475)
- chore: bump version to v6.62.0 [`b5ab2e0`](https://github.com/opengovsg/FormSG/commit/b5ab2e0d1615a5e9b0ed1829adcaf040ef700adc)

#### [v6.61.1](https://github.com/opengovsg/FormSG/compare/v6.61.0...v6.61.1)

> 22 June 2023

- undefined [`#6473`](https://github.com/opengovsg/FormSG/pull/6473)
- chore: bump version to v6.60.1 [`c7b88d4`](https://github.com/opengovsg/FormSG/commit/c7b88d4d94ccdf9a65177bfb12878e0ddce43c5d)
- fix: initialize payoutProcessError with default value [`ce96883`](https://github.com/opengovsg/FormSG/commit/ce96883bad81c00b9a895ab400ed45b6feeecb59)

#### [v6.61.0](https://github.com/opengovsg/FormSG/compare/v6.60.0...v6.61.0)

> 22 June 2023

- feat: Add getStartOfDay function [`#6467`](https://github.com/opengovsg/FormSG/pull/6467)
- feat: track webhook metrics in DataDog [`#6469`](https://github.com/opengovsg/FormSG/pull/6469)
- chore: Send issue reported notification email to admin [`#6468`](https://github.com/opengovsg/FormSG/pull/6468)
- chore(deps-dev): bump @typescript-eslint/parser from 5.59.11 to 5.60.0 in /shared [`#6470`](https://github.com/opengovsg/FormSG/pull/6470)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.59.11 to 5.60.0 in /shared [`#6471`](https://github.com/opengovsg/FormSG/pull/6471)
- feat: email onboarding and help center of payments landing page [`#6462`](https://github.com/opengovsg/FormSG/pull/6462)
- fix(deps): bump libphonenumber-js from 1.10.34 to 1.10.36 in /shared [`#6466`](https://github.com/opengovsg/FormSG/pull/6466)
- fix: payout webhooks not returning OK [`#6436`](https://github.com/opengovsg/FormSG/pull/6436)
- fix(deps): bump type-fest from 3.11.1 to 3.12.0 in /shared [`#6464`](https://github.com/opengovsg/FormSG/pull/6464)
- feat: (BE) create and update admin feedback  [`#6454`](https://github.com/opengovsg/FormSG/pull/6454)
- build: merge v6.60.0 into develop  [`#6461`](https://github.com/opengovsg/FormSG/pull/6461)
- build: release v6.60.0 [`#6460`](https://github.com/opengovsg/FormSG/pull/6460)
- test: add payout cases [`d0eb2d4`](https://github.com/opengovsg/FormSG/commit/d0eb2d4f5ec741ffa9faa2742a713c9e2e7100b1)
- test: add tests for getMetadataPaymentId, cleanup test cases [`a5a06be`](https://github.com/opengovsg/FormSG/commit/a5a06bebe35d2f9c9d819997fa172baeb0c26190)
- chore: bump version to v6.61.0 [`0ebf793`](https://github.com/opengovsg/FormSG/commit/0ebf7932eefe031bbc1d535afbf2f02e1863f4fd)

#### [v6.60.0](https://github.com/opengovsg/FormSG/compare/v6.59.0...v6.60.0)

> 13 June 2023

- fix: use 400 instead of 500 for gogov err status code [`#6455`](https://github.com/opengovsg/FormSG/pull/6455)
- chore(deps-dev): bump @typescript-eslint/parser from 5.59.9 to 5.59.11 in /shared [`#6458`](https://github.com/opengovsg/FormSG/pull/6458)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.59.9 to 5.59.11 in /shared [`#6459`](https://github.com/opengovsg/FormSG/pull/6459)
- fix(deps): bump zod from 3.20.2 to 3.21.4 [`#6456`](https://github.com/opengovsg/FormSG/pull/6456)
- build: merge v6.59.0 into develop [`#6453`](https://github.com/opengovsg/FormSG/pull/6453)
- chore: remove placeholder stripe keys [`#6451`](https://github.com/opengovsg/FormSG/pull/6451)
- build: release v6.59.0 [`#6449`](https://github.com/opengovsg/FormSG/pull/6449)
- chore: bump version to v6.60.0 [`12111e0`](https://github.com/opengovsg/FormSG/commit/12111e0ccb5c41836ac557b3d57a196fe1ca43f2)

#### [v6.59.0](https://github.com/opengovsg/FormSG/compare/v6.58.0...v6.59.0)

> 12 June 2023

- feat: placeholder landing page for payments [`#6440`](https://github.com/opengovsg/FormSG/pull/6440)
- feat: MyInfo over sgID backend [`#6337`](https://github.com/opengovsg/FormSG/pull/6337)
- chore(deps): bump fast-xml-parser, @aws-sdk/client-secrets-manager and @aws-sdk/client-ssm in /functions/form-payment-reconciliation [`#6434`](https://github.com/opengovsg/FormSG/pull/6434)
- chore(deps-dev): bump @babel/preset-env from 7.20.2 to 7.22.5 [`#6446`](https://github.com/opengovsg/FormSG/pull/6446)
- fix(deps): bump date-fns from 2.29.3 to 2.30.0 [`#6443`](https://github.com/opengovsg/FormSG/pull/6443)
- feat: migrate banners on React to non-'React'-suffixed env vars [`#6441`](https://github.com/opengovsg/FormSG/pull/6441)
- feat: payment banners on landing and login pages [`#6431`](https://github.com/opengovsg/FormSG/pull/6431)
- build(deps): [Snyk] Security upgrade @aws-sdk/client-cloudwatch-logs from 3.342.0 to 3.347.1 [`#6437`](https://github.com/opengovsg/FormSG/pull/6437)
- chore: remove unused angular deps [`#6438`](https://github.com/opengovsg/FormSG/pull/6438)
- fix: legacy frontend routing [`#6430`](https://github.com/opengovsg/FormSG/pull/6430)
- chore(deps): bump fast-xml-parser and @aws-sdk/credential-providers in /scripts/20230317_whitespace_issue [`#6433`](https://github.com/opengovsg/FormSG/pull/6433)
- chore(deps-dev): bump @playwright/test from 1.29.1 to 1.34.3 [`#6391`](https://github.com/opengovsg/FormSG/pull/6391)
- fix: use payment intent data for preview [`#6432`](https://github.com/opengovsg/FormSG/pull/6432)
- feat: bearer token authentication for public APIs [`#6376`](https://github.com/opengovsg/FormSG/pull/6376)
- build: merge v6.58.0 into develop [`#6429`](https://github.com/opengovsg/FormSG/pull/6429)
- chore(deps-dev): bump @typescript-eslint/parser from 5.59.8 to 5.59.9 in /shared [`#6428`](https://github.com/opengovsg/FormSG/pull/6428)
- fix(deps): bump libphonenumber-js from 1.10.33 to 1.10.34 in /shared [`#6427`](https://github.com/opengovsg/FormSG/pull/6427)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.59.8 to 5.59.9 in /shared [`#6426`](https://github.com/opengovsg/FormSG/pull/6426)
- build: release v6.58.0 [`#6423`](https://github.com/opengovsg/FormSG/pull/6423)
- chore: bump version to v6.59.0 [`dc0e12d`](https://github.com/opengovsg/FormSG/commit/dc0e12d7bec0cd9f7ca1331433a5137d4c183096)

#### [v6.58.0](https://github.com/opengovsg/FormSG/compare/v6.57.0...v6.58.0)

> 5 June 2023

- fix: learn more link for what's new drawer [`#6422`](https://github.com/opengovsg/FormSG/pull/6422)
- feat: GoGov link shortener [`#6369`](https://github.com/opengovsg/FormSG/pull/6369)
- fix: add payment field to numVisibleFields [`#6414`](https://github.com/opengovsg/FormSG/pull/6414)
- chore: remove support for legacy stripe metadata [`#6415`](https://github.com/opengovsg/FormSG/pull/6415)
- chore: delete angular [`#6344`](https://github.com/opengovsg/FormSG/pull/6344)
- feat: restricting days date validation [`#5136`](https://github.com/opengovsg/FormSG/pull/5136)
- feat: add debit card to copy and dashboard banner for payments [`#6416`](https://github.com/opengovsg/FormSG/pull/6416)
- style: Use S$ instead of SGD [`#6417`](https://github.com/opengovsg/FormSG/pull/6417)
- fix(deps): bump libphonenumber-js from 1.10.31 to 1.10.33 in /shared [`#6421`](https://github.com/opengovsg/FormSG/pull/6421)
- build: merge v6.57.0 into develop [`#6413`](https://github.com/opengovsg/FormSG/pull/6413)
- build: release v6.57.0 [`#6412`](https://github.com/opengovsg/FormSG/pull/6412)
- chore: bump version to v6.58.0 [`7f4460d`](https://github.com/opengovsg/FormSG/commit/7f4460d58621b2760808e4331476607a39adb1f7)

#### [v6.57.0](https://github.com/opengovsg/FormSG/compare/v6.56.0...v6.57.0)

> 31 May 2023

- build: merge v6.56.0 into develop [`#6410`](https://github.com/opengovsg/FormSG/pull/6410)
- feat: add a call-to-action for info modals [`#6411`](https://github.com/opengovsg/FormSG/pull/6411)
- build: release v6.56.0 [`#6409`](https://github.com/opengovsg/FormSG/pull/6409)
- chore: bump version to v6.57.0 [`24d1c73`](https://github.com/opengovsg/FormSG/commit/24d1c73e38e227f4da688e3bc43e82587e8a5cb3)

#### [v6.56.0](https://github.com/opengovsg/FormSG/compare/v6.55.0...v6.56.0)

> 31 May 2023

- feat: Inject response time to DD v2 [`#6406`](https://github.com/opengovsg/FormSG/pull/6406)
- feat: payment manual sync [`#6102`](https://github.com/opengovsg/FormSG/pull/6102)
- feat: copy changes before payments is released to prod [`#6407`](https://github.com/opengovsg/FormSG/pull/6407)
- fix(deps): bump type-fest from 3.11.0 to 3.11.1 in /shared [`#6408`](https://github.com/opengovsg/FormSG/pull/6408)
- feat: capture paths with (accidental) trailing slashes [`#6405`](https://github.com/opengovsg/FormSG/pull/6405)
- feat: download payment guide from AWS [`#6403`](https://github.com/opengovsg/FormSG/pull/6403)
- fix: use balance transaction fees from stripe [`#6404`](https://github.com/opengovsg/FormSG/pull/6404)
- ci: remove staging-al2 branch [`#6397`](https://github.com/opengovsg/FormSG/pull/6397)
- revert: "feat: inject normalised response time to DD" [`#6402`](https://github.com/opengovsg/FormSG/pull/6402)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.59.7 to 5.59.8 in /shared [`#6401`](https://github.com/opengovsg/FormSG/pull/6401)
- chore(deps-dev): bump @typescript-eslint/parser from 5.59.7 to 5.59.8 in /shared [`#6400`](https://github.com/opengovsg/FormSG/pull/6400)
- fix(deps): bump libphonenumber-js from 1.10.30 to 1.10.31 in /shared [`#6399`](https://github.com/opengovsg/FormSG/pull/6399)
- feat: inject normalised response time to DD [`#6387`](https://github.com/opengovsg/FormSG/pull/6387)
- fix: payment settings copy - business details, icon and rendering [`#6390`](https://github.com/opengovsg/FormSG/pull/6390)
- chore(deps-dev): bump @types/lodash from 4.14.194 to 4.14.195 in /shared [`#6396`](https://github.com/opengovsg/FormSG/pull/6396)
- build: merge v6.55.0 into develop [`#6394`](https://github.com/opengovsg/FormSG/pull/6394)
- build: release v6.55.0 [`#6393`](https://github.com/opengovsg/FormSG/pull/6393)
- chore: bump version to v6.56.0 [`abd48b1`](https://github.com/opengovsg/FormSG/commit/abd48b1f79088679af2588da3702015116112871)

#### [v6.55.0](https://github.com/opengovsg/FormSG/compare/v6.54.0...v6.55.0)

> 26 May 2023

- fix: reinstate feedback rating to DD [`#6388`](https://github.com/opengovsg/FormSG/pull/6388)
- build: merge v6.54.0 into develop [`#6386`](https://github.com/opengovsg/FormSG/pull/6386)
- feat: direct admins to payments settings page [`#6348`](https://github.com/opengovsg/FormSG/pull/6348)
- build: release v6.54.0 [`#6385`](https://github.com/opengovsg/FormSG/pull/6385)
- chore: bump version to v6.55.0 [`5b6d3dc`](https://github.com/opengovsg/FormSG/commit/5b6d3dcb36710546643b1e9ac3b6b7270b4e93f9)

#### [v6.54.0](https://github.com/opengovsg/FormSG/compare/v6.53.0...v6.54.0)

> 25 May 2023

- feat: add response time to submission [`#6377`](https://github.com/opengovsg/FormSG/pull/6377)
- feat: update payment settings copy for production launch [`#6381`](https://github.com/opengovsg/FormSG/pull/6381)
- build: merge v6.53.0 into develop [`#6383`](https://github.com/opengovsg/FormSG/pull/6383)
- * fix: date-picker bug for negative UTC timezones attempt 3 (#6261) [`#6382`](https://github.com/opengovsg/FormSG/pull/6382)
- chore: bump version to v6.54.0 [`6cdd323`](https://github.com/opengovsg/FormSG/commit/6cdd3230d9cce0f2e4c09c372c5bfe10c67b6a1b)

#### [v6.53.0](https://github.com/opengovsg/FormSG/compare/v6.52.0...v6.53.0)

> 24 May 2023

- fix: date-picker bug for negative UTC timezones attempt 3 [`#6261`](https://github.com/opengovsg/FormSG/pull/6261)
- build: merge v6.52.0 into develop [`#6380`](https://github.com/opengovsg/FormSG/pull/6380)
- build: release v6.52.0 [`#6378`](https://github.com/opengovsg/FormSG/pull/6378)
- chore: bump version to v6.53.0 [`5685d09`](https://github.com/opengovsg/FormSG/commit/5685d093672ec0bc14ad7b5db43c40aa4999bcec)

#### [v6.52.0](https://github.com/opengovsg/FormSG/compare/v6.51.0...v6.52.0)

> 23 May 2023

- fix: test card banner to show when pending payment and non-prod [`#6375`](https://github.com/opengovsg/FormSG/pull/6375)
- chore(deps-dev): bump @typescript-eslint/parser from 5.59.6 to 5.59.7 in /shared [`#6374`](https://github.com/opengovsg/FormSG/pull/6374)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.59.6 to 5.59.7 in /shared [`#6373`](https://github.com/opengovsg/FormSG/pull/6373)
- chore(deps-dev): bump jest-mock-axios from 4.6.2 to 4.7.2 [`#6370`](https://github.com/opengovsg/FormSG/pull/6370)
- feat: add target account id directly to payment documents [`#6360`](https://github.com/opengovsg/FormSG/pull/6360)
- build: merge v6.51.0 back into develop [`#6367`](https://github.com/opengovsg/FormSG/pull/6367)
- test: delete angular e2e tests, migrate remaining test helpers to `__tests__/` [`#6341`](https://github.com/opengovsg/FormSG/pull/6341)
- chore(deps-dev): bump jest and @types/jest [`#6363`](https://github.com/opengovsg/FormSG/pull/6363)
- build: release v6.51.0 [`#6362`](https://github.com/opengovsg/FormSG/pull/6362)
- fix(deps): bump type-fest from 3.10.0 to 3.11.0 in /shared [`#6365`](https://github.com/opengovsg/FormSG/pull/6365)
- chore: bump version to v6.52.0 [`533974c`](https://github.com/opengovsg/FormSG/commit/533974c178eff7cda92c0351f407cc0e3e984e73)

#### [v6.51.0](https://github.com/opengovsg/FormSG/compare/v6.50.3...v6.51.0)

> 21 May 2023

- feat: duplicate fields to next row [`#6285`](https://github.com/opengovsg/FormSG/pull/6285)
- chore(deps-dev): bump jest-environment-jsdom from 29.3.1 to 29.5.0 [`#5883`](https://github.com/opengovsg/FormSG/pull/5883)
- fix(FRM-768): add missing fields to sample-submission endpoint [`#6358`](https://github.com/opengovsg/FormSG/pull/6358)
- build: merge v6.50.4 back into develop [`#6356`](https://github.com/opengovsg/FormSG/pull/6356)
- build: hotfix v6.50.4 fix lint error [`#6357`](https://github.com/opengovsg/FormSG/pull/6357)
- chore: bump version to v6.51.0 [`f1b3897`](https://github.com/opengovsg/FormSG/commit/f1b3897acf55357987de5739fd2fd1d0058d236f)
- fix: fix lint error (mising trainling comma) [`b4f038f`](https://github.com/opengovsg/FormSG/commit/b4f038f5a5e1f6bdf6bdf21fb28b14a40b1e3cb0)

#### [v6.50.3](https://github.com/opengovsg/FormSG/compare/v6.50.0...v6.50.3)

> 18 May 2023

- build: hotfix 6.50.3 add missing enum value to BounceType [`#6355`](https://github.com/opengovsg/FormSG/pull/6355)
- build: hotfix v6.50.2 [`#6353`](https://github.com/opengovsg/FormSG/pull/6353)
- build: release 6.50.0 hotfix [`#6350`](https://github.com/opengovsg/FormSG/pull/6350)
- * test: add stories for admin and public forms with payments (#6292) [`#6347`](https://github.com/opengovsg/FormSG/pull/6347)
- fix: env vars to determine payment copy to show [`f4f5998`](https://github.com/opengovsg/FormSG/commit/f4f59984d13054f60ffeb0c770bfabf56500d4a3)
- fix: Add missing enum value to bounceType [`c78af16`](https://github.com/opengovsg/FormSG/commit/c78af16eee012a0f42ca387587d8b92aa236f7e7)
- chore: bump hotfix version to 6.50.2 [`4363f0a`](https://github.com/opengovsg/FormSG/commit/4363f0ac4b66131e29645b5050a89d250fa3a086)

#### [v6.50.0](https://github.com/opengovsg/FormSG/compare/v6.49.0...v6.50.0)

> 18 May 2023

- feat: add sample-submission endpoint to retrieve sample submission data of a public form [`#6325`](https://github.com/opengovsg/FormSG/pull/6325)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.276.0 to 3.332.0 [`#6345`](https://github.com/opengovsg/FormSG/pull/6345)
- chore: remove conditional frontend routing [`#6190`](https://github.com/opengovsg/FormSG/pull/6190)
- fix: rm white box for payment preview when disabled [`#6342`](https://github.com/opengovsg/FormSG/pull/6342)
- chore: remove support for legacy stripe metadata [`#6264`](https://github.com/opengovsg/FormSG/pull/6264)
- fix(deps): bump stripe from 11.1.0 to 12.5.0 [`#6330`](https://github.com/opengovsg/FormSG/pull/6330)
- fix: disable payment resume and duplicate modals in preview [`#6334`](https://github.com/opengovsg/FormSG/pull/6334)
- feat: required copy updates for payment launch on prod [`#6327`](https://github.com/opengovsg/FormSG/pull/6327)
- fix(deps): bump vm2 from 3.9.17 to 3.9.18 [`#6333`](https://github.com/opengovsg/FormSG/pull/6333)
- fix(deps): bump twilio from 4.7.2 to 4.11.0 [`#6328`](https://github.com/opengovsg/FormSG/pull/6328)
- fix: pin MockPass version [`#6324`](https://github.com/opengovsg/FormSG/pull/6324)
- chore: add code of conduct from contributor covenant [`#6326`](https://github.com/opengovsg/FormSG/pull/6326)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.59.5 to 5.59.6 in /shared [`#6332`](https://github.com/opengovsg/FormSG/pull/6332)
- chore(deps-dev): bump @typescript-eslint/parser from 5.59.5 to 5.59.6 in /shared [`#6331`](https://github.com/opengovsg/FormSG/pull/6331)
- chore(deps-dev): bump @types/jsonfile from 6.1.0 to 6.1.1 [`#6329`](https://github.com/opengovsg/FormSG/pull/6329)
- feat: retain image metadata after compression [`#6320`](https://github.com/opengovsg/FormSG/pull/6320)
- fix: type change due to upgrade in types/express to 4.17.17 [`#6319`](https://github.com/opengovsg/FormSG/pull/6319)
- fix: playwright tests cancelled after timeout (and other issues) [`#6308`](https://github.com/opengovsg/FormSG/pull/6308)
- perf: conditionally use hooks based on activeness of field row [`#6303`](https://github.com/opengovsg/FormSG/pull/6303)
- feat: prevent prefill editing [`#6097`](https://github.com/opengovsg/FormSG/pull/6097)
- chore(deps-dev): bump axios-mock-adapter from 1.21.2 to 1.21.4 [`#6313`](https://github.com/opengovsg/FormSG/pull/6313)
- chore(deps-dev): bump husky from 8.0.2 to 8.0.3 [`#6312`](https://github.com/opengovsg/FormSG/pull/6312)
- chore(deps-dev): bump @types/opossum from 6.2.2 to 6.2.3 [`#6316`](https://github.com/opengovsg/FormSG/pull/6316)
- fix(deps): bump @sentry/browser from 7.28.1 to 7.51.2 [`#6314`](https://github.com/opengovsg/FormSG/pull/6314)
- chore(deps-dev): bump @types/express from 4.17.14 to 4.17.17 [`#6311`](https://github.com/opengovsg/FormSG/pull/6311)
- feat: add local dev support for twilio [`#5881`](https://github.com/opengovsg/FormSG/pull/5881)
- fix: squished logic block either option [`#6305`](https://github.com/opengovsg/FormSG/pull/6305)
- chore(deps-dev): bump jest-extended from 1.2.1 to 3.2.4 [`#5793`](https://github.com/opengovsg/FormSG/pull/5793)
- chore(deps-dev): bump type-fest from 2.19.0 to 3.10.0 [`#6270`](https://github.com/opengovsg/FormSG/pull/6270)
- build(deps): bump http-cache-semantics from 4.1.0 to 4.1.1 in /frontend [`#5729`](https://github.com/opengovsg/FormSG/pull/5729)
- build(deps): bump json5 from 1.0.1 to 1.0.2 in /frontend [`#5688`](https://github.com/opengovsg/FormSG/pull/5688)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.59.2 to 5.59.5 in /shared [`#6288`](https://github.com/opengovsg/FormSG/pull/6288)
- chore(deps-dev): bump @babel/plugin-transform-runtime from 7.19.6 to 7.21.4 [`#6297`](https://github.com/opengovsg/FormSG/pull/6297)
- build: merge release v6.49.0 to develop [`#6302`](https://github.com/opengovsg/FormSG/pull/6302)
- test: add stories for admin and public forms with payments [`#6292`](https://github.com/opengovsg/FormSG/pull/6292)
- build: release v6.49.0 [`#6298`](https://github.com/opengovsg/FormSG/pull/6298)
- chore: bump version to v6.50.0 [`295d09b`](https://github.com/opengovsg/FormSG/commit/295d09b94c17b45e09d90d1e9a1585a4a1531155)

#### [v6.49.0](https://github.com/opengovsg/FormSG/compare/v6.48.0...v6.49.0)

> 11 May 2023

- feat: control feature flags through DB [`#6286`](https://github.com/opengovsg/FormSG/pull/6286)
- build: merge release v6.48.0 to develop [`#6295`](https://github.com/opengovsg/FormSG/pull/6295)
- feat: control payment methods through stripe dashboard [`#6272`](https://github.com/opengovsg/FormSG/pull/6272)
- feat: add business field mutation to form-level [`#6236`](https://github.com/opengovsg/FormSG/pull/6236)
- build: release v6.48.0 [`#6291`](https://github.com/opengovsg/FormSG/pull/6291)
- chore: bump version to v6.49.0 [`e0b174b`](https://github.com/opengovsg/FormSG/commit/e0b174b55ccdbdae3c3754cce0540d81d3bc3dc9)

#### [v6.48.0](https://github.com/opengovsg/FormSG/compare/v6.47.0...v6.48.0)

> 9 May 2023

- feat: update sms copy to remove link (policy) [`#6289`](https://github.com/opengovsg/FormSG/pull/6289)
- chore(deps-dev): bump @typescript-eslint/parser from 5.59.2 to 5.59.5 in /shared [`#6287`](https://github.com/opengovsg/FormSG/pull/6287)
- build: merge release v6.47.0 to develop  [`#6281`](https://github.com/opengovsg/FormSG/pull/6281)
- fix: add missing env var in docker_compose.yml [`#6284`](https://github.com/opengovsg/FormSG/pull/6284)
- build: release v6.47.0 [`#6279`](https://github.com/opengovsg/FormSG/pull/6279)
- chore: bump version to v6.47.0 [`002b8b6`](https://github.com/opengovsg/FormSG/commit/002b8b6b66c6cc199921311a2ea1800644bcc332)
- chore: bump version to v6.48.0 [`074746f`](https://github.com/opengovsg/FormSG/commit/074746f55303ab1ac2fb7e398b04bf91451fa9a0)

#### [v6.47.0](https://github.com/opengovsg/FormSG/compare/v6.46.0...v6.47.0)

> 8 May 2023

- fix(deps): bump libphonenumber-js from 1.10.28 to 1.10.30 in /shared [`#6278`](https://github.com/opengovsg/FormSG/pull/6278)
- feat: add frontend datadog logging to CSV responses download [`#6266`](https://github.com/opengovsg/FormSG/pull/6266)
- fix: migrate to withTransaction for retries [`#6263`](https://github.com/opengovsg/FormSG/pull/6263)
- feat: remove web flag from release script [`#6269`](https://github.com/opengovsg/FormSG/pull/6269)
- fix(deps): bump type-fest from 3.9.0 to 3.10.0 in /shared [`#6271`](https://github.com/opengovsg/FormSG/pull/6271)
- feat: add payment item details to payment page [`#6235`](https://github.com/opengovsg/FormSG/pull/6235)
- fix: add env parameter to Stripe metadata, check value before processing events [`#6234`](https://github.com/opengovsg/FormSG/pull/6234)
- fix: switch captcha to download from globally accessible domain [`#6243`](https://github.com/opengovsg/FormSG/pull/6243)
- fix: check payments channel before updating payments field [`#6258`](https://github.com/opengovsg/FormSG/pull/6258)
- feat: payment preview banner [`#6230`](https://github.com/opengovsg/FormSG/pull/6230)
- build: merge release v6.46.0 to develop  [`#6256`](https://github.com/opengovsg/FormSG/pull/6256)
- * fix: only return previous payment id (#6210) [`#6254`](https://github.com/opengovsg/FormSG/pull/6254)
- chore: bump version to v6.46.0 [`be1e65f`](https://github.com/opengovsg/FormSG/commit/be1e65f2923ec97fd6457f2637557af2afc50996)
- chore: bump version to v6.47.0 [`29b56cc`](https://github.com/opengovsg/FormSG/commit/29b56cc5423160e55a2e041ff57fec9e91f02bdb)

#### [v6.46.0](https://github.com/opengovsg/FormSG/compare/v6.45.0...v6.46.0)

> 3 May 2023

- fix: missing paymentReceiptEmail for fetch fallback submissions [`#6252`](https://github.com/opengovsg/FormSG/pull/6252)
- fix: update payment modal to be fullpage on mobile [`#6219`](https://github.com/opengovsg/FormSG/pull/6219)
- fix: move payment drawer to Payments tab within builder drawer [`#6213`](https://github.com/opengovsg/FormSG/pull/6213)
- fix(deps): bump date-fns from 2.29.3 to 2.30.0 in /shared [`#6220`](https://github.com/opengovsg/FormSG/pull/6220)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.59.1 to 5.59.2 in /shared [`#6224`](https://github.com/opengovsg/FormSG/pull/6224)
- chore(deps-dev): bump @typescript-eslint/parser from 5.59.1 to 5.59.2 in /shared [`#6225`](https://github.com/opengovsg/FormSG/pull/6225)
- ci: use different payments secrets for separate staging environments [`#6181`](https://github.com/opengovsg/FormSG/pull/6181)
- fix: add payout pending section to individual response page [`#6214`](https://github.com/opengovsg/FormSG/pull/6214)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.59.0 to 5.59.1 in /shared [`#6185`](https://github.com/opengovsg/FormSG/pull/6185)
- fix: only return previous payment id [`#6210`](https://github.com/opengovsg/FormSG/pull/6210)
- build: merge release v6.45.0 to develop [`#6205`](https://github.com/opengovsg/FormSG/pull/6205)
- build: release v6.45.0 [`#6200`](https://github.com/opengovsg/FormSG/pull/6200)
- chore: bump version to v6.46.0 [`767e7e5`](https://github.com/opengovsg/FormSG/commit/767e7e55c3e8f058963e890b1c249704d6db1459)

#### [v6.45.0](https://github.com/opengovsg/FormSG/compare/v6.44.1...v6.45.0)

> 26 April 2023

- chore: update payment guide in payment unsupported msg [`#6199`](https://github.com/opengovsg/FormSG/pull/6199)
- fix(deps): bump type-fest from 3.8.0 to 3.9.0 in /shared [`#6195`](https://github.com/opengovsg/FormSG/pull/6195)
- chore: update previous payment typing and hooks [`#6191`](https://github.com/opengovsg/FormSG/pull/6191)
- chore: add missed out changelog for 6.44.1 [`#6197`](https://github.com/opengovsg/FormSG/pull/6197)
- build: merge release v6.44.1 to develop [`#6196`](https://github.com/opengovsg/FormSG/pull/6196)
- build: release v6.44.1 [`#6193`](https://github.com/opengovsg/FormSG/pull/6193)
- perf: memoize field row containers [`#6189`](https://github.com/opengovsg/FormSG/pull/6189)
- build: merge release v6.44.0 to develop [`#6187`](https://github.com/opengovsg/FormSG/pull/6187)
- chore: bump version to v6.45.0 [`336f4c8`](https://github.com/opengovsg/FormSG/commit/336f4c8ad072d3b582a646e21010eac4b5119ee7)
- docs: fix CHANGELOG.md to have only 1 section for v6.45.0 [`4fe9d00`](https://github.com/opengovsg/FormSG/commit/4fe9d00234bed21f0943e26cc9d7c2db96afcdd3)

#### [v6.44.1](https://github.com/opengovsg/FormSG/compare/v6.44.0...v6.44.1)

> 25 April 2023

- build: release v6.44.0 [`#6186`](https://github.com/opengovsg/FormSG/pull/6186)
- chore: bump version to v6.44.1 [`d9da624`](https://github.com/opengovsg/FormSG/commit/d9da62488b59373c3c2c80878a343028861db912)
- update copy for invoice [`66823d3`](https://github.com/opengovsg/FormSG/commit/66823d32d6ae56002f681b903f0725db814b40f9)

#### [v6.44.0](https://github.com/opengovsg/FormSG/compare/v6.43.0...v6.44.0)

> 25 April 2023

- chore(deps-dev): bump @typescript-eslint/parser from 5.59.0 to 5.59.1 in /shared [`#6184`](https://github.com/opengovsg/FormSG/pull/6184)
- fix: move form title and response id to the end of invoice [`#6180`](https://github.com/opengovsg/FormSG/pull/6180)
- feat: email check for previous payment  [`#6170`](https://github.com/opengovsg/FormSG/pull/6170)
- feat: rename receipt to invoice [`#6179`](https://github.com/opengovsg/FormSG/pull/6179)
- chore: local dev stripe webhook listener [`#6147`](https://github.com/opengovsg/FormSG/pull/6147)
- fix: add description to verify payment email field [`#6176`](https://github.com/opengovsg/FormSG/pull/6176)
- build: merge release v6.43.0 to develop [`#6171`](https://github.com/opengovsg/FormSG/pull/6171)
- build: release v6.43.0 [`#6169`](https://github.com/opengovsg/FormSG/pull/6169)
- chore: bump version to v6.44.0 [`197d5d7`](https://github.com/opengovsg/FormSG/commit/197d5d7be592526dd0f647a8a6d51e3dedde8b40)

#### [v6.43.0](https://github.com/opengovsg/FormSG/compare/v6.42.2...v6.43.0)

> 21 April 2023

- fix: normalize email field values to lowercase [`#6163`](https://github.com/opengovsg/FormSG/pull/6163)
- fix: lift mongoose sessions for copying submissions to Stripe webhook handler level [`#6157`](https://github.com/opengovsg/FormSG/pull/6157)
- build: merge release v6.42.2 to develop [`#6165`](https://github.com/opengovsg/FormSG/pull/6165)
- feat(admin): add invoice url on response page [`#6137`](https://github.com/opengovsg/FormSG/pull/6137)
- feat: add formId to payment document [`#6158`](https://github.com/opengovsg/FormSG/pull/6158)
- feat: send payment confirmation email with invoice receipt [`#6145`](https://github.com/opengovsg/FormSG/pull/6145)
- fix: order of parser middleware [`#6164`](https://github.com/opengovsg/FormSG/pull/6164)
- fix(deps): bump vm2 from 3.9.16 to 3.9.17 [`#6162`](https://github.com/opengovsg/FormSG/pull/6162)
- fix: add missing context provider on endpagedrawer and paymentdrawer [`#6160`](https://github.com/opengovsg/FormSG/pull/6160)
- refactor: scope drawer width change only to affected components [`#6076`](https://github.com/opengovsg/FormSG/pull/6076)
- build: merge release v6.42.0 to develop  [`#6150`](https://github.com/opengovsg/FormSG/pull/6150)
- chore: bump version to v6.43.0 [`54a42e6`](https://github.com/opengovsg/FormSG/commit/54a42e6700f6e81101f8bc788460e98eb5a38355)
- feat: normalize payment contact email on backend [`9f1a2b5`](https://github.com/opengovsg/FormSG/commit/9f1a2b5ae47dc7276701b91f6444e153c9a95bf3)

#### [v6.42.2](https://github.com/opengovsg/FormSG/compare/v6.42.0...v6.42.2)

> 21 April 2023

- fix: reset the 40mb limit for json payloads [`#6155`](https://github.com/opengovsg/FormSG/pull/6155)
- build: release v6.42.0 [`#6149`](https://github.com/opengovsg/FormSG/pull/6149)
- fix: use payment Id to get payment receipt [`#6146`](https://github.com/opengovsg/FormSG/pull/6146)
- revert: date-picker bug for negative UTC timezones (#6096) [`#6144`](https://github.com/opengovsg/FormSG/pull/6144)
- build: release v6.41.1 [`#6134`](https://github.com/opengovsg/FormSG/pull/6134)
- build: release v6.41.0 [`#6128`](https://github.com/opengovsg/FormSG/pull/6128)
- chore: bump version to 6.42.2 [`e3f2f5b`](https://github.com/opengovsg/FormSG/commit/e3f2f5b8b1ceba74bc3375747d4f5ef683f707ac)
- build: bump version to 6.42.1 [`ca49296`](https://github.com/opengovsg/FormSG/commit/ca4929660048fab262b058237e58d03f91362198)
- chore: bump version to v6.42.0 [`465b6fe`](https://github.com/opengovsg/FormSG/commit/465b6fefe64023ea782526217da186718dd38cd5)

#### [v6.42.0](https://github.com/opengovsg/FormSG/compare/v6.41.1...v6.42.0)

> 20 April 2023

- feat: payment mvp [`#6095`](https://github.com/opengovsg/FormSG/pull/6095)
- build: merge release v6.41.1 to develop [`#6136`](https://github.com/opengovsg/FormSG/pull/6136)
- chore: make hsts header follow recommendation from csa [`#6106`](https://github.com/opengovsg/FormSG/pull/6106)
- fix(deps): bump xml2js and aws-sdk [`#6084`](https://github.com/opengovsg/FormSG/pull/6084)
- feat: track nodejs runtime metrics in APM [`#6120`](https://github.com/opengovsg/FormSG/pull/6120)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.58.0 to 5.59.0 in /shared [`#6104`](https://github.com/opengovsg/FormSG/pull/6104)
- fix(deps): bump libphonenumber-js from 1.10.26 to 1.10.28 in /shared [`#6119`](https://github.com/opengovsg/FormSG/pull/6119)
- fix: date-picker bug for negative UTC timezones [`#6096`](https://github.com/opengovsg/FormSG/pull/6096)
- chore(deps-dev): bump @typescript-eslint/parser from 5.58.0 to 5.59.0 in /shared [`#6105`](https://github.com/opengovsg/FormSG/pull/6105)
- chore: prune error logs for ndi oidc key retrieval error [`#6098`](https://github.com/opengovsg/FormSG/pull/6098)
- chore(deps-dev): bump @types/lodash from 4.14.192 to 4.14.194 in /shared [`#6100`](https://github.com/opengovsg/FormSG/pull/6100)
- fix(deps): bump vm2 from 3.9.15 to 3.9.16 [`#6092`](https://github.com/opengovsg/FormSG/pull/6092)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.57.1 to 5.58.0 in /shared [`#6082`](https://github.com/opengovsg/FormSG/pull/6082)
- chore(deps-dev): bump @typescript-eslint/parser from 5.57.1 to 5.58.0 in /shared [`#6083`](https://github.com/opengovsg/FormSG/pull/6083)
- fix(deps): bump vm2 from 3.9.11 to 3.9.15 [`#6075`](https://github.com/opengovsg/FormSG/pull/6075)
- fix(deps): bump type-fest from 3.7.2 to 3.8.0 in /shared [`#6064`](https://github.com/opengovsg/FormSG/pull/6064)
- build: merge release v6.40.0 into develop [`#6072`](https://github.com/opengovsg/FormSG/pull/6072)
- chore: bump version to v6.42.0 [`39d299f`](https://github.com/opengovsg/FormSG/commit/39d299f3ab8830a2e01d3e11d4705ebbb72768b1)

#### [v6.41.1](https://github.com/opengovsg/FormSG/compare/v6.41.0...v6.41.1)

> 19 April 2023

- build: release v6.41.0 [`#6128`](https://github.com/opengovsg/FormSG/pull/6128)
- chore: bump version to 6.41.1 [`80ee0c4`](https://github.com/opengovsg/FormSG/commit/80ee0c4cae2d90ffd2f98c3d30d3fe3d08922243)

#### [v6.41.0](https://github.com/opengovsg/FormSG/compare/v6.40.0...v6.41.0)

> 19 April 2023

- chore: make hsts header follow recommendation from csa [`#6106`](https://github.com/opengovsg/FormSG/pull/6106)
- fix(deps): bump xml2js and aws-sdk [`#6084`](https://github.com/opengovsg/FormSG/pull/6084)
- feat: track nodejs runtime metrics in APM [`#6120`](https://github.com/opengovsg/FormSG/pull/6120)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.58.0 to 5.59.0 in /shared [`#6104`](https://github.com/opengovsg/FormSG/pull/6104)
- fix(deps): bump libphonenumber-js from 1.10.26 to 1.10.28 in /shared [`#6119`](https://github.com/opengovsg/FormSG/pull/6119)
- fix: date-picker bug for negative UTC timezones [`#6096`](https://github.com/opengovsg/FormSG/pull/6096)
- chore(deps-dev): bump @typescript-eslint/parser from 5.58.0 to 5.59.0 in /shared [`#6105`](https://github.com/opengovsg/FormSG/pull/6105)
- chore: prune error logs for ndi oidc key retrieval error [`#6098`](https://github.com/opengovsg/FormSG/pull/6098)
- chore(deps-dev): bump @types/lodash from 4.14.192 to 4.14.194 in /shared [`#6100`](https://github.com/opengovsg/FormSG/pull/6100)
- fix(deps): bump vm2 from 3.9.15 to 3.9.16 [`#6092`](https://github.com/opengovsg/FormSG/pull/6092)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.57.1 to 5.58.0 in /shared [`#6082`](https://github.com/opengovsg/FormSG/pull/6082)
- chore(deps-dev): bump @typescript-eslint/parser from 5.57.1 to 5.58.0 in /shared [`#6083`](https://github.com/opengovsg/FormSG/pull/6083)
- fix(deps): bump vm2 from 3.9.11 to 3.9.15 [`#6075`](https://github.com/opengovsg/FormSG/pull/6075)
- fix(deps): bump type-fest from 3.7.2 to 3.8.0 in /shared [`#6064`](https://github.com/opengovsg/FormSG/pull/6064)
- build: merge release v6.40.0 into develop [`#6072`](https://github.com/opengovsg/FormSG/pull/6072)
- build: release v6.40.0 [`#6071`](https://github.com/opengovsg/FormSG/pull/6071)
- chore: bump version to v6.41.0 [`5055b51`](https://github.com/opengovsg/FormSG/commit/5055b51c5505aab5e8f2a00907e2ee2a9f793e88)

#### [v6.40.0](https://github.com/opengovsg/FormSG/compare/v6.39.0...v6.40.0)

> 6 April 2023

- build: merge release v6.39.0 into develop [`#6070`](https://github.com/opengovsg/FormSG/pull/6070)
- fix(AttachmentField): correctly clear attachment on upload error [`#6069`](https://github.com/opengovsg/FormSG/pull/6069)
- build: release v6.39.0 [`#6068`](https://github.com/opengovsg/FormSG/pull/6068)
- chore: bump version to v6.40.0 [`d4441e2`](https://github.com/opengovsg/FormSG/commit/d4441e276a30b373d64dcc7838f1798049ccf105)

#### [v6.39.0](https://github.com/opengovsg/FormSG/compare/v6.38.0...v6.39.0)

> 6 April 2023

- chore: revert "fix: remove timezone from datepicker (#6025)" [`#6066`](https://github.com/opengovsg/FormSG/pull/6066)
- fix(AttachmentField): clone attachment to (hopefully) fix NetworkError [`#6042`](https://github.com/opengovsg/FormSG/pull/6042)
- fix: bump downshift from 6.1.12 to 7.3.2, a11y fixes for single select and multiselect [`#5909`](https://github.com/opengovsg/FormSG/pull/5909)
- fix: remove timezone from datepicker [`#6025`](https://github.com/opengovsg/FormSG/pull/6025)
- chore(deps-dev): bump @typescript-eslint/parser from 5.57.0 to 5.57.1 in /shared [`#6032`](https://github.com/opengovsg/FormSG/pull/6032)
- fix(deps): bump libphonenumber-js from 1.10.24 to 1.10.26 in /shared [`#6033`](https://github.com/opengovsg/FormSG/pull/6033)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.57.0 to 5.57.1 in /shared [`#6031`](https://github.com/opengovsg/FormSG/pull/6031)
- fix(deps): bump type-fest from 3.7.1 to 3.7.2 in /shared [`#6015`](https://github.com/opengovsg/FormSG/pull/6015)
- fix: add staging-alt2 to deployment script [`#6019`](https://github.com/opengovsg/FormSG/pull/6019)
- build: merge release 6.38.0 to develop [`#6017`](https://github.com/opengovsg/FormSG/pull/6017)
- build: release v6.38.0 [`#6004`](https://github.com/opengovsg/FormSG/pull/6004)
- chore: bump version to v6.39.0 [`081515a`](https://github.com/opengovsg/FormSG/commit/081515a2521c950dac7261f4b6c1b1b423c3af16)

#### [v6.38.0](https://github.com/opengovsg/FormSG/compare/v6.37.0...v6.38.0)

> 30 March 2023

- feat: more logging on fetch fallback [`#6008`](https://github.com/opengovsg/FormSG/pull/6008)
- feat: implement fetch API fallback for network error [`#5948`](https://github.com/opengovsg/FormSG/pull/5948)
- fix: lowercase collaborator endpoint emails [`#5992`](https://github.com/opengovsg/FormSG/pull/5992)
- chore(deps-dev): bump @typescript-eslint/parser from 5.56.0 to 5.57.0 in /shared [`#5995`](https://github.com/opengovsg/FormSG/pull/5995)
- chore(deps-dev): bump @types/lodash from 4.14.191 to 4.14.192 in /shared [`#5997`](https://github.com/opengovsg/FormSG/pull/5997)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.56.0 to 5.57.0 in /shared [`#5996`](https://github.com/opengovsg/FormSG/pull/5996)
- fix(deps): bump type-fest from 3.7.0 to 3.7.1 in /shared [`#5991`](https://github.com/opengovsg/FormSG/pull/5991)
- build: merge v6.37.0 into develop  [`#5989`](https://github.com/opengovsg/FormSG/pull/5989)
- build: release v6.37.0 [`#5988`](https://github.com/opengovsg/FormSG/pull/5988)

#### [v6.37.0](https://github.com/opengovsg/FormSG/compare/v6.36.0...v6.37.0)

> 24 March 2023

- fix(deps): bump type-fest from 3.6.1 to 3.7.0 in /shared [`#5986`](https://github.com/opengovsg/FormSG/pull/5986)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.55.0 to 5.56.0 in /shared [`#5953`](https://github.com/opengovsg/FormSG/pull/5953)
- chore(deps-dev): bump @typescript-eslint/parser from 5.52.0 to 5.56.0 [`#5978`](https://github.com/opengovsg/FormSG/pull/5978)
- fix: submit admin feedback form [`#5981`](https://github.com/opengovsg/FormSG/pull/5981)
- fix: typo in readme [`#5979`](https://github.com/opengovsg/FormSG/pull/5979)
- docs: improve contribution guidelines [`#5925`](https://github.com/opengovsg/FormSG/pull/5925)
- fix: move permission list validation from model level to service layer [`#5946`](https://github.com/opengovsg/FormSG/pull/5946)
- chore(deps-dev): bump eslint-config-prettier from 8.7.0 to 8.8.0 in /shared [`#5952`](https://github.com/opengovsg/FormSG/pull/5952)
- chore(deps-dev): bump @typescript-eslint/parser from 5.55.0 to 5.56.0 in /shared [`#5954`](https://github.com/opengovsg/FormSG/pull/5954)
- chore(deps-dev): bump csv-parse from 5.3.3 to 5.3.6 [`#5951`](https://github.com/opengovsg/FormSG/pull/5951)
- docs: Script to find invalid whitespaces [`#5945`](https://github.com/opengovsg/FormSG/pull/5945)
- chore(deps-dev): bump rimraf from 3.0.2 to 4.4.0 [`#5947`](https://github.com/opengovsg/FormSG/pull/5947)
- build: merge Release 6.36.1 back into develop [`#5941`](https://github.com/opengovsg/FormSG/pull/5941)
- fix(deps): bump libphonenumber-js from 1.10.15 to 1.10.24 [`#5943`](https://github.com/opengovsg/FormSG/pull/5943)
- fix: trim dropdown options for logic check [`#5940`](https://github.com/opengovsg/FormSG/pull/5940)
- fix(deps): bump moment-timezone from 0.5.40 to 0.5.41 [`#5939`](https://github.com/opengovsg/FormSG/pull/5939)
- test(e2e): add storage mode e2e tests [`#5926`](https://github.com/opengovsg/FormSG/pull/5926)
- chore(deps-dev): bump jest-localstorage-mock from 2.4.25 to 2.4.26 [`#5916`](https://github.com/opengovsg/FormSG/pull/5916)
- fix(deps): bump libphonenumber-js from 1.10.21 to 1.10.24 in /shared [`#5936`](https://github.com/opengovsg/FormSG/pull/5936)
- chore(deps): bump @opengovsg/myinfo-gov-client from 4.0.1 to 4.0.2 [`#5931`](https://github.com/opengovsg/FormSG/pull/5931)
- feat: otp prefix for respondents email and mobile fields [`#5874`](https://github.com/opengovsg/FormSG/pull/5874)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.54.1 to 5.55.0 in /shared [`#5923`](https://github.com/opengovsg/FormSG/pull/5923)
- feat: update uen entity types [`#5915`](https://github.com/opengovsg/FormSG/pull/5915)
- chore(deps-dev): bump @typescript-eslint/parser from 5.54.1 to 5.55.0 in /shared [`#5922`](https://github.com/opengovsg/FormSG/pull/5922)
- test(e2e/email): add form auth tests [`#5876`](https://github.com/opengovsg/FormSG/pull/5876)
- build: merge v6.36.0 into develop [`#5914`](https://github.com/opengovsg/FormSG/pull/5914)
- build: release v6.36.0 [`#5913`](https://github.com/opengovsg/FormSG/pull/5913)
- chore: bump version to v6.37.0 [`b4d24eb`](https://github.com/opengovsg/FormSG/commit/b4d24eb14f8a80bff56d19e6fa23975d5661cce9)
- chore: bump version to 6.36.1 [`faf75b5`](https://github.com/opengovsg/FormSG/commit/faf75b5a7d0d12745e9a0104c541fb66cca17258)

#### [v6.36.0](https://github.com/opengovsg/FormSG/compare/v6.35.0...v6.36.0)

> 9 March 2023

- feat: add unlisted agency issued UENs list [`#5911`](https://github.com/opengovsg/FormSG/pull/5911)
- feat: auto trim uen field [`#5910`](https://github.com/opengovsg/FormSG/pull/5910)
- fix(deps): bump ts-essentials from 9.3.0 to 9.3.1 [`#5908`](https://github.com/opengovsg/FormSG/pull/5908)
- fix(deps): bump jose from 4.11.1 to 4.13.1 [`#5907`](https://github.com/opengovsg/FormSG/pull/5907)
- build: merge v6.35.0 into develop [`#5904`](https://github.com/opengovsg/FormSG/pull/5904)
- chore: fix release prep script [`#5902`](https://github.com/opengovsg/FormSG/pull/5902)
- build: release v6.35.0 [`#5901`](https://github.com/opengovsg/FormSG/pull/5901)
- chore(deps-dev): bump eslint-config-prettier from 8.6.0 to 8.7.0 in /shared [`#5895`](https://github.com/opengovsg/FormSG/pull/5895)
- chore(deps-dev): bump eslint-plugin-simple-import-sort from 8.0.0 to 10.0.0 [`#5771`](https://github.com/opengovsg/FormSG/pull/5771)
- chore(deps-dev): bump @typescript-eslint/parser from 5.54.0 to 5.54.1 in /shared [`#5892`](https://github.com/opengovsg/FormSG/pull/5892)
- chore: bump version to v6.36.0 [`d8d2b59`](https://github.com/opengovsg/FormSG/commit/d8d2b59db62d195916a8fcc3d84659dd20687de4)

#### [v6.35.0](https://github.com/opengovsg/FormSG/compare/v6.34.0...v6.35.0)

> 8 March 2023

- feat: log network error [`#5891`](https://github.com/opengovsg/FormSG/pull/5891)
- fix(deps): bump zod from 3.21.0 to 3.21.4 in /shared [`#5893`](https://github.com/opengovsg/FormSG/pull/5893)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.54.0 to 5.54.1 in /shared [`#5894`](https://github.com/opengovsg/FormSG/pull/5894)
- fix: engine specification [`#5885`](https://github.com/opengovsg/FormSG/pull/5885)
- feat: connect DataDog RUM and traces [`#5875`](https://github.com/opengovsg/FormSG/pull/5875)
- chore: update package.json to loosen up engine version checks [`#5882`](https://github.com/opengovsg/FormSG/pull/5882)
- fix(deps): bump zod from 3.20.6 to 3.21.0 in /shared [`#5877`](https://github.com/opengovsg/FormSG/pull/5877)
- fix: add auto-trimming for NRIC field [`#5855`](https://github.com/opengovsg/FormSG/pull/5855)
- build: merge release v6.34.0 into develop [`#5863`](https://github.com/opengovsg/FormSG/pull/5863)
- build: release v6.34.0 [`#5860`](https://github.com/opengovsg/FormSG/pull/5860)
- chore: bump version to v6.35.0 [`14fbb2a`](https://github.com/opengovsg/FormSG/commit/14fbb2a8e33d2526c664d26f0a3919721c903014)

#### [v6.34.0](https://github.com/opengovsg/FormSG/compare/v6.33.0...v6.34.0)

> 1 March 2023

- chore: revert "feat: merge payment-mvp branch into develop" [`#5858`](https://github.com/opengovsg/FormSG/pull/5858)
- build: merge release v6.33.0 into develop  [`#5859`](https://github.com/opengovsg/FormSG/pull/5859)
- build: release v6.33.0 [`#5853`](https://github.com/opengovsg/FormSG/pull/5853)
- chore: bump version to v6.34.0 [`4624819`](https://github.com/opengovsg/FormSG/commit/46248191e9b5f69e7400ee9b03dd1decdae43e96)

#### [v6.33.0](https://github.com/opengovsg/FormSG/compare/v6.32.0...v6.33.0)

> 28 February 2023

- feat: merge payment-mvp branch into develop [`#5851`](https://github.com/opengovsg/FormSG/pull/5851)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.52.0 to 5.54.0 in /shared [`#5847`](https://github.com/opengovsg/FormSG/pull/5847)
- chore(deps-dev): bump @typescript-eslint/parser from 5.53.0 to 5.54.0 in /shared [`#5846`](https://github.com/opengovsg/FormSG/pull/5846)
- fix(deps): bump libphonenumber-js from 1.10.20 to 1.10.21 in /shared [`#5841`](https://github.com/opengovsg/FormSG/pull/5841)
- fix(deps): bump type-fest from 3.6.0 to 3.6.1 in /shared [`#5840`](https://github.com/opengovsg/FormSG/pull/5840)
- feat: add prefix to OTPs [`#5828`](https://github.com/opengovsg/FormSG/pull/5828)
- build: merge release v6.32.0 into develop  [`#5833`](https://github.com/opengovsg/FormSG/pull/5833)
- [Snyk] Security upgrade @aws-sdk/client-cloudwatch-logs from 3.241.0 to 3.276.0 [`#5835`](https://github.com/opengovsg/FormSG/pull/5835)
- build: release v6.32.0 [`#5832`](https://github.com/opengovsg/FormSG/pull/5832)
- chore: bump version to v6.33.0 [`6508dc0`](https://github.com/opengovsg/FormSG/commit/6508dc09bb519392afbc426c6b68257c4e83515d)

#### [v6.32.0](https://github.com/opengovsg/FormSG/compare/v6.31.0...v6.32.0)

> 23 February 2023

- fix(deps): [Snyk] upgrade twilio from 3.84.0 to 4.0.0 [`#5720`](https://github.com/opengovsg/FormSG/pull/5720)
- fix: meta tags for public form pages [`#5799`](https://github.com/opengovsg/FormSG/pull/5799)
- fix: strip whitespace for logic conditions on frontend [`#5796`](https://github.com/opengovsg/FormSG/pull/5796)
- fix: update readme testing section with correct node version [`#5795`](https://github.com/opengovsg/FormSG/pull/5795)
- chore(deps-dev): bump @typescript-eslint/parser from 5.52.0 to 5.53.0 in /shared [`#5797`](https://github.com/opengovsg/FormSG/pull/5797)
- fix(deps): bump type-fest from 3.5.7 to 3.6.0 in /shared [`#5794`](https://github.com/opengovsg/FormSG/pull/5794)
- fix(a11y): change heading label from instruction and section field container to h2 element [`#5786`](https://github.com/opengovsg/FormSG/pull/5786)
- build: merge release v6.31.0 into develop  [`#5785`](https://github.com/opengovsg/FormSG/pull/5785)
- fix(a11y/windows): read qn number for all fields [`#5788`](https://github.com/opengovsg/FormSG/pull/5788)
- fix: save secret key per form with useQuery to prevent need for entering secret key [`#5743`](https://github.com/opengovsg/FormSG/pull/5743)
- fix(deps): bump node-jose from 2.1.1 to 2.2.0 [`#5790`](https://github.com/opengovsg/FormSG/pull/5790)
- build: release v6.31.0 [`#5784`](https://github.com/opengovsg/FormSG/pull/5784)
- chore(deps-dev): bump core-js from 3.27.2 to 3.28.0 [`#5779`](https://github.com/opengovsg/FormSG/pull/5779)
- chore: bump version to v6.32.0 [`b9b3cb8`](https://github.com/opengovsg/FormSG/commit/b9b3cb8b68a3b319de679b2dab76201a9677dddd)

#### [v6.31.0](https://github.com/opengovsg/FormSG/compare/v6.30.0...v6.31.0)

> 16 February 2023

- fix: use readAsArrayBuffer polyfill when browser does not recognise arrayBuffer [`#5782`](https://github.com/opengovsg/FormSG/pull/5782)
- fix(a11y): move aria required and invalid from individual rating options to rating group [`#5767`](https://github.com/opengovsg/FormSG/pull/5767)
- fix(a11y/windows): read out question text when using Tab to navigate [`#5768`](https://github.com/opengovsg/FormSG/pull/5768)
- fix(deps): bump libphonenumber-js from 1.10.19 to 1.10.20 in /shared [`#5780`](https://github.com/opengovsg/FormSG/pull/5780)
- chore(deps-dev): bump stylelint-config-prettier from 9.0.4 to 9.0.5 [`#5778`](https://github.com/opengovsg/FormSG/pull/5778)
- build: merge release v6.30.0 into develop [`#5776`](https://github.com/opengovsg/FormSG/pull/5776)
- build: release v6.30.0 [`#5775`](https://github.com/opengovsg/FormSG/pull/5775)
- chore: bump version to v6.31.0 [`320b9b2`](https://github.com/opengovsg/FormSG/commit/320b9b29161530ffc18a475ffd3b8608d0b74939)

#### [v6.30.0](https://github.com/opengovsg/FormSG/compare/v6.29.0...v6.30.0)

> 15 February 2023

- feat: use find instead of aggregation for better performance [`#5770`](https://github.com/opengovsg/FormSG/pull/5770)
- fix(deps): bump opossum from 7.0.1 to 7.1.0 [`#5774`](https://github.com/opengovsg/FormSG/pull/5774)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.51.0 to 5.52.0 in /shared [`#5761`](https://github.com/opengovsg/FormSG/pull/5761)
- chore(deps-dev): bump @typescript-eslint/parser from 5.47.0 to 5.52.0 [`#5772`](https://github.com/opengovsg/FormSG/pull/5772)
- chore: remove instrumentation for email performance monitoring and SES migration [`#5766`](https://github.com/opengovsg/FormSG/pull/5766)
- docs: add BrowserStack acknowledgement to readme [`#5769`](https://github.com/opengovsg/FormSG/pull/5769)
- fix: inefficient form metadata query leading to excessive memory usage [`#5763`](https://github.com/opengovsg/FormSG/pull/5763)
- chore: remove numbering for API service errors [`#5750`](https://github.com/opengovsg/FormSG/pull/5750)
- chore: add req meta to static asset endpoint log [`#5752`](https://github.com/opengovsg/FormSG/pull/5752)
- chore: drop unsafe-perm from dockerfile [`#5764`](https://github.com/opengovsg/FormSG/pull/5764)
- chore(deps-dev): bump @typescript-eslint/parser from 5.51.0 to 5.52.0 in /shared [`#5762`](https://github.com/opengovsg/FormSG/pull/5762)
- fix(deps): bump nodemailer from 6.8.0 to 6.9.1 [`#5760`](https://github.com/opengovsg/FormSG/pull/5760)
- fix(deps): bump @babel/runtime from 7.20.7 to 7.20.13 [`#5759`](https://github.com/opengovsg/FormSG/pull/5759)
- chore(deps-dev): bump eslint-plugin-playwright from 0.11.2 to 0.12.0 [`#5757`](https://github.com/opengovsg/FormSG/pull/5757)
- chore(deps-dev): bump core-js from 3.26.1 to 3.27.2 [`#5758`](https://github.com/opengovsg/FormSG/pull/5758)
- chore(deps-dev): bump ts-jest from 29.0.3 to 29.0.5 [`#5756`](https://github.com/opengovsg/FormSG/pull/5756)
- chore: revert "fix(deps): bump connect-mongo from 4.4.1 to 4.6.0 (#5545)" [`#5753`](https://github.com/opengovsg/FormSG/pull/5753)
- fix(deps): bump connect-mongo from 4.4.1 to 4.6.0 [`#5545`](https://github.com/opengovsg/FormSG/pull/5545)
- fix(deps): bump libphonenumber-js from 1.10.18 to 1.10.19 in /shared [`#5725`](https://github.com/opengovsg/FormSG/pull/5725)
- chore: update README.md to fix bug on first setup instructions (export NODE_OPTIONS) [`#5745`](https://github.com/opengovsg/FormSG/pull/5745)
- fix: ogp logo svgr [`#5749`](https://github.com/opengovsg/FormSG/pull/5749)
- fix(deps): bump neverthrow from 5.0.1 to 6.0.0 [`#5660`](https://github.com/opengovsg/FormSG/pull/5660)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.49.0 to 5.51.0 in /shared [`#5734`](https://github.com/opengovsg/FormSG/pull/5734)
- fix(deps): bump jsonwebtoken from 8.5.1 to 9.0.0 [`#5611`](https://github.com/opengovsg/FormSG/pull/5611)
- fix(deps): bump zod from 3.20.3 to 3.20.6 in /shared [`#5741`](https://github.com/opengovsg/FormSG/pull/5741)
- fix(deps): bump type-fest from 3.5.6 to 3.5.7 in /shared [`#5742`](https://github.com/opengovsg/FormSG/pull/5742)
- fix(deps): bump @sideway/formula from 3.0.0 to 3.0.1 [`#5739`](https://github.com/opengovsg/FormSG/pull/5739)
- fix(deps): bump zod from 3.20.2 to 3.20.3 in /shared [`#5738`](https://github.com/opengovsg/FormSG/pull/5738)
- fix(deps): bump type-fest from 3.5.4 to 3.5.6 in /shared [`#5736`](https://github.com/opengovsg/FormSG/pull/5736)
- chore(deps-dev): bump @typescript-eslint/parser from 5.49.0 to 5.51.0 in /shared [`#5735`](https://github.com/opengovsg/FormSG/pull/5735)
- fix(deps): bump http-cache-semantics from 4.1.0 to 4.1.1 [`#5728`](https://github.com/opengovsg/FormSG/pull/5728)
- fix(deps): bump validator from 13.7.0 to 13.9.0 in /shared [`#5727`](https://github.com/opengovsg/FormSG/pull/5727)
- fix(deps): bump type-fest from 3.5.3 to 3.5.4 in /shared [`#5723`](https://github.com/opengovsg/FormSG/pull/5723)
- fix(deps): bump cookiejar from 2.1.3 to 2.1.4 [`#5719`](https://github.com/opengovsg/FormSG/pull/5719)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.48.2 to 5.49.0 in /shared [`#5718`](https://github.com/opengovsg/FormSG/pull/5718)
- chore(deps-dev): bump @typescript-eslint/parser from 5.48.2 to 5.49.0 in /shared [`#5717`](https://github.com/opengovsg/FormSG/pull/5717)
- fix(deps): bump type-fest from 3.5.2 to 3.5.3 in /shared [`#5716`](https://github.com/opengovsg/FormSG/pull/5716)
- build: backport v6.29.0 to develop [`#5714`](https://github.com/opengovsg/FormSG/pull/5714)
- chore(deps-dev): bump @typescript-eslint/parser from 5.48.1 to 5.48.2 in /shared [`#5711`](https://github.com/opengovsg/FormSG/pull/5711)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.48.1 to 5.48.2 in /shared [`#5712`](https://github.com/opengovsg/FormSG/pull/5712)
- fix(deps): bump type-fest from 3.5.1 to 3.5.2 in /shared [`#5709`](https://github.com/opengovsg/FormSG/pull/5709)
- build: release v6.29.0 [`#5707`](https://github.com/opengovsg/FormSG/pull/5707)
- chore: bump version to v6.30.0 [`23f612c`](https://github.com/opengovsg/FormSG/commit/23f612c4b8459ffc5070ab011eced9fcc7618957)

#### [v6.29.0](https://github.com/opengovsg/FormSG/compare/v6.28.2...v6.29.0)

> 12 January 2023

- feat: improved FE logging for unexpected errors [`#5705`](https://github.com/opengovsg/FormSG/pull/5705)
- fix(deps): bump libphonenumber-js from 1.10.17 to 1.10.18 in /shared [`#5706`](https://github.com/opengovsg/FormSG/pull/5706)
- build: merge v6.28.2 into develop [`#5702`](https://github.com/opengovsg/FormSG/pull/5702)
- fix(deps): bump convict from 6.2.3 to 6.2.4 [`#5704`](https://github.com/opengovsg/FormSG/pull/5704)
- build: hotfix v6.28.2 for datadog error logs [`#5700`](https://github.com/opengovsg/FormSG/pull/5700)
- chore: bump version to v6.29.0 [`a0e4bce`](https://github.com/opengovsg/FormSG/commit/a0e4bcea9fd872473a2901862f7e4416eb85df07)
- fix: add check for attachment.name [`1f559c5`](https://github.com/opengovsg/FormSG/commit/1f559c53d2984665020eafe2c1f59d4dfd2db8c8)

#### [v6.28.2](https://github.com/opengovsg/FormSG/compare/v6.28.1...v6.28.2)

> 10 January 2023

- fix: update submission data keys for preview forms [`#5698`](https://github.com/opengovsg/FormSG/pull/5698)
- fix: remove formInputs from logs [`41f21a6`](https://github.com/opengovsg/FormSG/commit/41f21a6fb26bfaa6d79bd64a10cc1c6bd0e40f51)
- chore: bump version to 6.28.2 [`4b74d3b`](https://github.com/opengovsg/FormSG/commit/4b74d3bc93bfb021fd3a98f33f754fd2bce6dd37)

#### [v6.28.1](https://github.com/opengovsg/FormSG/compare/v6.28.0...v6.28.1)

> 10 January 2023

- build: release v6.28.0 [`#5697`](https://github.com/opengovsg/FormSG/pull/5697)
- chore: bump version to v6.28.1 [`e8eed1c`](https://github.com/opengovsg/FormSG/commit/e8eed1c9c817edcc700592f7ecaded9f413fc665)
- fix: add timestamp field for submissionData in PreviewFormProvider [`4c86ace`](https://github.com/opengovsg/FormSG/commit/4c86aceda9ec18a69889f4a83acd640283cc999b)

#### [v6.28.0](https://github.com/opengovsg/FormSG/compare/v6.27.0...v6.28.0)

> 10 January 2023

- build: merge release 6.27.0 to develop [`#5695`](https://github.com/opengovsg/FormSG/pull/5695)
- revert: "build: merge release 6.27.0 to develop" [`#5696`](https://github.com/opengovsg/FormSG/pull/5696)
- feat: add datadog logging for frontend errors [`#5667`](https://github.com/opengovsg/FormSG/pull/5667)
- build: merge release 6.27.0 to develop [`#5685`](https://github.com/opengovsg/FormSG/pull/5685)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.48.0 to 5.48.1 in /shared [`#5692`](https://github.com/opengovsg/FormSG/pull/5692)
- chore(deps-dev): bump @typescript-eslint/parser from 5.48.0 to 5.48.1 in /shared [`#5693`](https://github.com/opengovsg/FormSG/pull/5693)
- docs: update readme [`#5691`](https://github.com/opengovsg/FormSG/pull/5691)
- fix(deps): bump libphonenumber-js from 1.10.15 to 1.10.17 in /shared [`#5690`](https://github.com/opengovsg/FormSG/pull/5690)
- fix(deps): bump type-fest from 3.5.0 to 3.5.1 in /shared [`#5687`](https://github.com/opengovsg/FormSG/pull/5687)
- build: release v6.27.0 [`#5684`](https://github.com/opengovsg/FormSG/pull/5684)
- chore: bump version to v6.28.0 [`f982046`](https://github.com/opengovsg/FormSG/commit/f982046d76bfb3b2d8ceec36daaf23dde3ac165b)

#### [v6.27.0](https://github.com/opengovsg/FormSG/compare/v6.26.0...v6.27.0)

> 4 January 2023

- fix: add submission time to end page, returned from server [`#5672`](https://github.com/opengovsg/FormSG/pull/5672)
- chore: log formAuthType when redirecting user to sp/cp/myinfo/sgid [`#5682`](https://github.com/opengovsg/FormSG/pull/5682)
- chore(deps-dev): bump @typescript-eslint/parser from 5.47.1 to 5.48.0 in /shared [`#5680`](https://github.com/opengovsg/FormSG/pull/5680)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.47.1 to 5.48.0 in /shared [`#5679`](https://github.com/opengovsg/FormSG/pull/5679)
- chore(deps-dev): bump eslint-config-prettier from 8.5.0 to 8.6.0 in /shared [`#5678`](https://github.com/opengovsg/FormSG/pull/5678)
- chore(deps-dev): bump eslint-plugin-jest from 27.1.7 to 27.2.0 [`#5677`](https://github.com/opengovsg/FormSG/pull/5677)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.234.0 to 3.241.0 [`#5676`](https://github.com/opengovsg/FormSG/pull/5676)
- fix(dev): form auth for dev env [`#5670`](https://github.com/opengovsg/FormSG/pull/5670)
- chore(deps-dev): bump eslint from 8.27.0 to 8.30.0 [`#5673`](https://github.com/opengovsg/FormSG/pull/5673)
- build: backport v6.26.0 into develop [`#5669`](https://github.com/opengovsg/FormSG/pull/5669)
- fix(deps): bump zod from 3.19.1 to 3.20.2 [`#5668`](https://github.com/opengovsg/FormSG/pull/5668)
- build: release v6.26.0 [`#5666`](https://github.com/opengovsg/FormSG/pull/5666)
- chore: bump version to v6.27.0 [`86b31d4`](https://github.com/opengovsg/FormSG/commit/86b31d4bd6959171842112bd7d8227841cbcda66)

#### [v6.26.0](https://github.com/opengovsg/FormSG/compare/v6.25.0...v6.26.0)

> 28 December 2022

- feat: add console.error to instances of arrayBuffer in the frontend [`#5659`](https://github.com/opengovsg/FormSG/pull/5659)
- fix: remove deprecated GA command set-output [`#5633`](https://github.com/opengovsg/FormSG/pull/5633)
- chore: swap cookie names for admin ui from `v2-admin-ui` to `v2-admin-ui-Jan-2023` [`#5665`](https://github.com/opengovsg/FormSG/pull/5665)
- fix: view full public form page when printed  [`#5596`](https://github.com/opengovsg/FormSG/pull/5596)
- fix: add frontend logging for network error [`#5663`](https://github.com/opengovsg/FormSG/pull/5663)
- fix: revert "chore(deps-dev): bump @types/express from 4.17.14 to 4.17.15" [`#5664`](https://github.com/opengovsg/FormSG/pull/5664)
- chore(deps-dev): bump typescript from 4.8.4 to 4.9.4 [`#5661`](https://github.com/opengovsg/FormSG/pull/5661)
- chore(deps-dev): bump @typescript-eslint/parser from 5.47.0 to 5.47.1 in /shared [`#5653`](https://github.com/opengovsg/FormSG/pull/5653)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.47.0 to 5.47.1 in /shared [`#5651`](https://github.com/opengovsg/FormSG/pull/5651)
- fix(deps): bump type-fest from 3.4.0 to 3.5.0 in /shared [`#5652`](https://github.com/opengovsg/FormSG/pull/5652)
- fix(deps): bump @babel/runtime from 7.20.6 to 7.20.7 [`#5650`](https://github.com/opengovsg/FormSG/pull/5650)
- chore(deps-dev): bump eslint-plugin-jest from 27.1.5 to 27.1.7 [`#5649`](https://github.com/opengovsg/FormSG/pull/5649)
- chore(deps-dev): bump @types/bluebird from 3.5.37 to 3.5.38 [`#5648`](https://github.com/opengovsg/FormSG/pull/5648)
- chore(deps-dev): bump prettier from 2.7.1 to 2.8.1 [`#5647`](https://github.com/opengovsg/FormSG/pull/5647)
- fix(deps): bump aws-sdk from 2.1255.0 to 2.1282.0 [`#5645`](https://github.com/opengovsg/FormSG/pull/5645)
- chore(deps-dev): bump @playwright/test from 1.29.0 to 1.29.1 [`#5644`](https://github.com/opengovsg/FormSG/pull/5644)
- chore(deps-dev): bump @typescript-eslint/parser from 5.45.1 to 5.47.0 [`#5642`](https://github.com/opengovsg/FormSG/pull/5642)
- chore(deps-dev): bump supertest from 6.3.1 to 6.3.3 [`#5643`](https://github.com/opengovsg/FormSG/pull/5643)
- fix(deps): bump openid-client from 5.3.0 to 5.3.1 [`#5640`](https://github.com/opengovsg/FormSG/pull/5640)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.44.0 to 5.47.0 [`#5641`](https://github.com/opengovsg/FormSG/pull/5641)
- chore(deps-dev): bump @opengovsg/mockpass from 3.0.3 to 3.0.4 [`#5639`](https://github.com/opengovsg/FormSG/pull/5639)
- fix(deps): bump opossum from 7.0.0 to 7.0.1 [`#5638`](https://github.com/opengovsg/FormSG/pull/5638)
- fix(deps): bump twilio from 3.83.2 to 3.84.0 [`#5637`](https://github.com/opengovsg/FormSG/pull/5637)
- chore(deps-dev): bump jest-localstorage-mock from 2.4.22 to 2.4.25 [`#5636`](https://github.com/opengovsg/FormSG/pull/5636)
- chore(deps-dev): bump @types/express from 4.17.14 to 4.17.15 [`#5635`](https://github.com/opengovsg/FormSG/pull/5635)
- build: merge release v6.25.0 into develop [`#5632`](https://github.com/opengovsg/FormSG/pull/5632)
- build: release v6.25.0 [`#5630`](https://github.com/opengovsg/FormSG/pull/5630)
- chore: bump version to v6.26.0 [`8a0b8e2`](https://github.com/opengovsg/FormSG/commit/8a0b8e2df75af8d9f59df5feee03f50211c4339d)

#### [v6.25.0](https://github.com/opengovsg/FormSG/compare/v6.24.1...v6.25.0)

> 23 December 2022

- build: remove lint steps from production Docker build [`#5623`](https://github.com/opengovsg/FormSG/pull/5623)
- feat: add form type, user agent and attachment types to public switchback form  [`#5582`](https://github.com/opengovsg/FormSG/pull/5582)
- ci: add node options to src_e2e test [`#5625`](https://github.com/opengovsg/FormSG/pull/5625)
- chore(deps-dev): bump @babel/core from 7.20.2 to 7.20.7 [`#5618`](https://github.com/opengovsg/FormSG/pull/5618)
- fix(deps): bump @sentry/browser from 7.28.0 to 7.28.1 [`#5617`](https://github.com/opengovsg/FormSG/pull/5617)
- fix(deps): bump dd-trace from 3.7.1 to 3.9.3 [`#5616`](https://github.com/opengovsg/FormSG/pull/5616)
- build: merge release 6.24.1 into develop [`#5622`](https://github.com/opengovsg/FormSG/pull/5622)
- build: Release v6.24.1 hotfix [`#5621`](https://github.com/opengovsg/FormSG/pull/5621)
- build: merge release 6.24.0 into develop [`#5619`](https://github.com/opengovsg/FormSG/pull/5619)
- chore: bump version to v6.25.0 [`8da99f6`](https://github.com/opengovsg/FormSG/commit/8da99f68dbb1ccbebda72ad95729aaf97e93a321)

#### [v6.24.1](https://github.com/opengovsg/FormSG/compare/v6.24.0...v6.24.1)

> 23 December 2022

- build: release v6.24.0 [`#5615`](https://github.com/opengovsg/FormSG/pull/5615)
- Revert "fix(deps): bump sqs-producer from 2.1.0 to 3.1.0 (#5590)" [`df3e488`](https://github.com/opengovsg/FormSG/commit/df3e488591c29d63c7c4853fe77b10ffb6f724b7)
- chore: bump version to v6.24.1 [`e2fd68c`](https://github.com/opengovsg/FormSG/commit/e2fd68cd0ca6ae62318ea33ffd03afdbe1594bd1)

#### [v6.24.0](https://github.com/opengovsg/FormSG/compare/v6.23.3...v6.24.0)

> 23 December 2022

- feat: initialise datadog in head [`#5571`](https://github.com/opengovsg/FormSG/pull/5571)
- build: merge 6.23.3 into develop [`#5614`](https://github.com/opengovsg/FormSG/pull/5614)
- ci: separate e2e and backend ci flows [`#5483`](https://github.com/opengovsg/FormSG/pull/5483)
- build: Release 6.23.3 hotfix [`#5612`](https://github.com/opengovsg/FormSG/pull/5612)
- fix(deps): bump sqs-consumer from 5.7.0 to 6.1.0 [`#5591`](https://github.com/opengovsg/FormSG/pull/5591)
- chore(deps-dev): bump @types/nodemailer from 6.4.6 to 6.4.7 [`#5609`](https://github.com/opengovsg/FormSG/pull/5609)
- fix(deps): bump @sentry/browser from 7.21.1 to 7.28.0 [`#5607`](https://github.com/opengovsg/FormSG/pull/5607)
- build: merge release 6.23.2 back to develop [`#5606`](https://github.com/opengovsg/FormSG/pull/5606)
- chore(deps-dev): bump regenerator from 0.14.9 to 0.14.10 [`#5608`](https://github.com/opengovsg/FormSG/pull/5608)
- test: fix race condition in field schema test [`#5604`](https://github.com/opengovsg/FormSG/pull/5604)
- fix: avoid using merge to set query after reordering fields [`#5605`](https://github.com/opengovsg/FormSG/pull/5605)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.46.1 to 5.47.0 in /shared [`#5592`](https://github.com/opengovsg/FormSG/pull/5592)
- fix(deps): bump sqs-producer from 2.1.0 to 3.1.0 [`#5590`](https://github.com/opengovsg/FormSG/pull/5590)
- feat: push static assets to s3 [`#5595`](https://github.com/opengovsg/FormSG/pull/5595)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.218.0 to 3.234.0 [`#5599`](https://github.com/opengovsg/FormSG/pull/5599)
- fix: return 404 for unmatched static assets [`#5579`](https://github.com/opengovsg/FormSG/pull/5579)
- chore: merge v6.23.1 to develop [`#5594`](https://github.com/opengovsg/FormSG/pull/5594)
- test: fix selectors for tests [`#5597`](https://github.com/opengovsg/FormSG/pull/5597)
- chore(deps-dev): bump lint-staged from 13.0.3 to 13.1.0 [`#5525`](https://github.com/opengovsg/FormSG/pull/5525)
- fix: fix hot reload not working due to missing `process` variable on React [`#5547`](https://github.com/opengovsg/FormSG/pull/5547)
- chore(deps-dev): bump @typescript-eslint/parser from 5.46.1 to 5.47.0 in /shared [`#5593`](https://github.com/opengovsg/FormSG/pull/5593)
- fix(deps): bump libphonenumber-js from 1.10.14 to 1.10.15 [`#5553`](https://github.com/opengovsg/FormSG/pull/5553)
- fix(deps): bump moment-timezone from 0.5.39 to 0.5.40 [`#5586`](https://github.com/opengovsg/FormSG/pull/5586)
- chore(deps-dev): bump @playwright/test from 1.27.1 to 1.29.0 [`#5585`](https://github.com/opengovsg/FormSG/pull/5585)
- fix(deps): bump zod from 3.19.1 to 3.20.2 in /shared [`#5562`](https://github.com/opengovsg/FormSG/pull/5562)
- fix(deps): bump type-fest from 3.3.0 to 3.4.0 in /shared [`#5563`](https://github.com/opengovsg/FormSG/pull/5563)
- fix(deps): bump formsg-javascript-sdk from 0.9.0 to 0.10.0 [`#5578`](https://github.com/opengovsg/FormSG/pull/5578)
- fix: remove unecessary import [`#5576`](https://github.com/opengovsg/FormSG/pull/5576)
- feat: upgrade axios to 1.2.1 [`#5568`](https://github.com/opengovsg/FormSG/pull/5568)
- chore: merge v6.23.0 into develop  [`#5574`](https://github.com/opengovsg/FormSG/pull/5574)
- chore: bump version to v6.24.0 [`13fa4f6`](https://github.com/opengovsg/FormSG/commit/13fa4f6eb7854ef91e632d8e316d180e57bb759b)
- Revert "fix(deps): bump sqs-consumer from 5.7.0 to 6.1.0 (#5591)" [`088902d`](https://github.com/opengovsg/FormSG/commit/088902d74fe8fde365859342aaacc7b735a777a3)

#### [v6.23.3](https://github.com/opengovsg/FormSG/compare/v6.23.2...v6.23.3)

> 23 December 2022

- build: Release v6.23.2 hotfix [`#5602`](https://github.com/opengovsg/FormSG/pull/5602)
- chore: bump version to 6.23.2 [`1256707`](https://github.com/opengovsg/FormSG/commit/1256707db95a30486c2ccfc731d9ff6cbdb7dc40)
- chore: bump version to v6.23.3 [`eb12af7`](https://github.com/opengovsg/FormSG/commit/eb12af7a132b15c757e5b8ebe3896428012e8544)
- chore: include headers when piping [`8b116b1`](https://github.com/opengovsg/FormSG/commit/8b116b1b7e7d132bf1e2a1c22804572faea42fdd)

#### [v6.23.2](https://github.com/opengovsg/FormSG/compare/v6.23.1...v6.23.2)

> 21 December 2022

- feat: push static assets to s3 [`#5595`](https://github.com/opengovsg/FormSG/pull/5595)
- fix: return 404 for unmatched static assets [`#5579`](https://github.com/opengovsg/FormSG/pull/5579)
- test: fix selectors for tests [`#5597`](https://github.com/opengovsg/FormSG/pull/5597)
- * fix: trim email input in frontend and backend [`#5581`](https://github.com/opengovsg/FormSG/pull/5581)

#### [v6.23.1](https://github.com/opengovsg/FormSG/compare/v6.23.0...v6.23.1)

> 16 December 2022

- fix(deps): bump formsg-javascript-sdk from 0.9.0 to 0.10.0 [`#5578`](https://github.com/opengovsg/FormSG/pull/5578)
- build: release v6.23.0 [`#5572`](https://github.com/opengovsg/FormSG/pull/5572)
- chore: bump version to v6.23.1 [`005fbea`](https://github.com/opengovsg/FormSG/commit/005fbea4377626ad3a81eef0bbe813428eb5ccc9)
- fix: trim email input in frontend and backend [`9662591`](https://github.com/opengovsg/FormSG/commit/96625918646779c5575aad563ffd521fd44776bc)

#### [v6.23.0](https://github.com/opengovsg/FormSG/compare/v6.22.0...v6.23.0)

> 15 December 2022

- feat: remove check for user in public form switchback modal [`#5570`](https://github.com/opengovsg/FormSG/pull/5570)
- chore: merge v6.22.0 into develop [`#5567`](https://github.com/opengovsg/FormSG/pull/5567)
- build: release v6.22.0 [`#5566`](https://github.com/opengovsg/FormSG/pull/5566)
- chore: bump version to v6.23.0 [`36f0642`](https://github.com/opengovsg/FormSG/commit/36f0642daceec158b567efcb30dbb25716ddfed0)

#### [v6.22.0](https://github.com/opengovsg/FormSG/compare/v6.21.0...v6.22.0)

> 14 December 2022

- fix: make email validation insensitive to domains case and trailing whitespace [`#5560`](https://github.com/opengovsg/FormSG/pull/5560)
- fix: remove background for desktop mode workspace filter button when filter is active [`#5565`](https://github.com/opengovsg/FormSG/pull/5565)
- feat: feature update for search and filter [`#5558`](https://github.com/opengovsg/FormSG/pull/5558)
- fix: move respondent switch env to the end of the form [`#5561`](https://github.com/opengovsg/FormSG/pull/5561)
- feat: search and filter for forms on the dashboard [`#5458`](https://github.com/opengovsg/FormSG/pull/5458)
- feat: enable sgID for all users [`#5531`](https://github.com/opengovsg/FormSG/pull/5531)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.46.0 to 5.46.1 in /shared [`#5556`](https://github.com/opengovsg/FormSG/pull/5556)
- chore(deps-dev): bump @typescript-eslint/parser from 5.46.0 to 5.46.1 in /shared [`#5554`](https://github.com/opengovsg/FormSG/pull/5554)
- chore(deps-dev): bump @types/uuid from 8.3.4 to 9.0.0 [`#5522`](https://github.com/opengovsg/FormSG/pull/5522)
- refactor: clean up old MyInfo cookie handling [`#5532`](https://github.com/opengovsg/FormSG/pull/5532)
- fix(deps): bump libphonenumber-js from 1.10.14 to 1.10.15 in /shared [`#5551`](https://github.com/opengovsg/FormSG/pull/5551)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.45.1 to 5.46.0 in /shared [`#5550`](https://github.com/opengovsg/FormSG/pull/5550)
- chore(deps-dev): bump @typescript-eslint/parser from 5.45.1 to 5.46.0 in /shared [`#5549`](https://github.com/opengovsg/FormSG/pull/5549)
- chore: merge v6.21.0 back to develop [`#5543`](https://github.com/opengovsg/FormSG/pull/5543)
- fix(deps): bump helmet from 6.0.0 to 6.0.1 [`#5546`](https://github.com/opengovsg/FormSG/pull/5546)
- build: release v6.21.0 [`#5541`](https://github.com/opengovsg/FormSG/pull/5541)
- chore: bump version to v6.22.0 [`b16cee6`](https://github.com/opengovsg/FormSG/commit/b16cee65f091862bd02b8adaeb01e69afe86ed19)

#### [v6.21.0](https://github.com/opengovsg/FormSG/compare/v6.20.0...v6.21.0)

> 7 December 2022

- fix: correctly handle captcha cancellation [`#5518`](https://github.com/opengovsg/FormSG/pull/5518)
- fix: filter out unusable React feedback [`#5537`](https://github.com/opengovsg/FormSG/pull/5537)
- fix(deps): bump qs from 6.5.2 to 6.5.3 [`#5540`](https://github.com/opengovsg/FormSG/pull/5540)
- fix(deps): bump @babel/runtime from 7.20.1 to 7.20.6 [`#5539`](https://github.com/opengovsg/FormSG/pull/5539)
- chore(deps-dev): bump @types/lodash from 4.14.189 to 4.14.191 [`#5538`](https://github.com/opengovsg/FormSG/pull/5538)
- test: remove example playwright tests [`#5536`](https://github.com/opengovsg/FormSG/pull/5536)
- chore: merge release v6.20.0 back to develop [`#5535`](https://github.com/opengovsg/FormSG/pull/5535)
- chore(deps-dev): bump @typescript-eslint/parser from 5.42.1 to 5.45.1 [`#5530`](https://github.com/opengovsg/FormSG/pull/5530)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.45.0 to 5.45.1 in /shared [`#5529`](https://github.com/opengovsg/FormSG/pull/5529)
- chore(deps-dev): bump @typescript-eslint/parser from 5.45.0 to 5.45.1 in /shared [`#5528`](https://github.com/opengovsg/FormSG/pull/5528)
- fix(deps): bump decode-uri-component from 0.2.0 to 0.2.2 [`#5526`](https://github.com/opengovsg/FormSG/pull/5526)
- chore(deps-dev): bump core-js from 3.26.0 to 3.26.1 [`#5521`](https://github.com/opengovsg/FormSG/pull/5521)
- fix: render saved title and esrvcId [`#5506`](https://github.com/opengovsg/FormSG/pull/5506)
- chore(deps-dev): bump @types/lodash from 4.14.190 to 4.14.191 in /shared [`#5509`](https://github.com/opengovsg/FormSG/pull/5509)
- fix: update feedback modal and switch env functionality [`#5411`](https://github.com/opengovsg/FormSG/pull/5411)
- fix: extend tags in then show logic blocks to be full width  [`#5507`](https://github.com/opengovsg/FormSG/pull/5507)
- build: Release v6.20.0 [`#5496`](https://github.com/opengovsg/FormSG/pull/5496)
- chore: bump version to v6.21.0 [`3d189cf`](https://github.com/opengovsg/FormSG/commit/3d189cfdc7c105eb31987d31c1b38cb82f402952)
- chore: fix changelog due to recut in v6.19.0 [`769efee`](https://github.com/opengovsg/FormSG/commit/769efee7d3552d5d675c1b81ed3320a931aafcb8)

#### [v6.20.0](https://github.com/opengovsg/FormSG/compare/v6.19.0...v6.20.0)

> 30 November 2022

- chore: decommission SAML support for Singpass / Corppass [`#5469`](https://github.com/opengovsg/FormSG/pull/5469)
- chore: update chromatic GA to only run in PRs [`#5488`](https://github.com/opengovsg/FormSG/pull/5488)
- build: release v6.19.0 [`#5481`](https://github.com/opengovsg/FormSG/pull/5481)
- chore: bump version to v6.20.0 [`54131bd`](https://github.com/opengovsg/FormSG/commit/54131bd9c354fbb9aa478ca871817c34b1544aaa)
- Merge pull request #5490 from opengovsg/release-al2 [`bf0984e`](https://github.com/opengovsg/FormSG/commit/bf0984e8ae74382fd455c0821b16976793990932)

#### [v6.19.0](https://github.com/opengovsg/FormSG/compare/v6.18.5...v6.19.0)

> 29 November 2022

- feat: add public form `/use-template` redirection to admin form template page [`#5486`](https://github.com/opengovsg/FormSG/pull/5486)
- fix: remove form title special characters validation [`#5485`](https://github.com/opengovsg/FormSG/pull/5485)
- chore: merge hotfix release v6.18.5 to develop [`#5480`](https://github.com/opengovsg/FormSG/pull/5480)
- feat: make the react form webpage printable for respondents [`#5437`](https://github.com/opengovsg/FormSG/pull/5437)
- fix: add duplicate template endpoint [`#5446`](https://github.com/opengovsg/FormSG/pull/5446)
- fix: update frontend error messaging for traceability [`#5456`](https://github.com/opengovsg/FormSG/pull/5456)
- build: hotfix release v6.18.5 [`#5473`](https://github.com/opengovsg/FormSG/pull/5473)
- fix(deps): bump type-fest from 3.2.0 to 3.3.0 in /shared [`#5478`](https://github.com/opengovsg/FormSG/pull/5478)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.44.0 to 5.45.0 in /shared [`#5479`](https://github.com/opengovsg/FormSG/pull/5479)
- chore(deps-dev): bump @typescript-eslint/parser from 5.44.0 to 5.45.0 in /shared [`#5477`](https://github.com/opengovsg/FormSG/pull/5477)
- chore(deps-dev): bump csv-parse from 5.3.1 to 5.3.3 [`#5475`](https://github.com/opengovsg/FormSG/pull/5475)
- fix: extend MyInfo login expiry to match env var [`#5464`](https://github.com/opengovsg/FormSG/pull/5464)
- chore: merge hotfix release v6.18.4 back to develop  [`#5472`](https://github.com/opengovsg/FormSG/pull/5472)
- feat: improve admin storage mode response printability [`#5460`](https://github.com/opengovsg/FormSG/pull/5460)
- chore(deps-dev): bump @babel/preset-env from 7.19.4 to 7.20.2 [`#5463`](https://github.com/opengovsg/FormSG/pull/5463)
- test: add email submission e2e tests [`#5162`](https://github.com/opengovsg/FormSG/pull/5162)
- feat: allow special chars in form title [`#5436`](https://github.com/opengovsg/FormSG/pull/5436)
- chore(deps-dev): bump husky from 8.0.1 to 8.0.2 [`#5457`](https://github.com/opengovsg/FormSG/pull/5457)
- fix(docker-compose): change ports from 5000 to 5001 [`#5455`](https://github.com/opengovsg/FormSG/pull/5455)
- chore(deps-dev): bump @types/lodash from 4.14.189 to 4.14.190 in /shared [`#5454`](https://github.com/opengovsg/FormSG/pull/5454)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.43.0 to 5.44.0 [`#5453`](https://github.com/opengovsg/FormSG/pull/5453)
- fix: update max dimension for image uploads [`#5451`](https://github.com/opengovsg/FormSG/pull/5451)
- fix(deps): bump @sentry/browser from 7.17.3 to 7.20.1 [`#5449`](https://github.com/opengovsg/FormSG/pull/5449)
- fix: disable submission in template mode [`#5443`](https://github.com/opengovsg/FormSG/pull/5443)
- fix(docker-compose): include US and SG SES env vars [`#5442`](https://github.com/opengovsg/FormSG/pull/5442)
- feat: use-template for forms [`#5377`](https://github.com/opengovsg/FormSG/pull/5377)
- chore(deps-dev): bump @typescript-eslint/parser from 5.43.0 to 5.44.0 in /shared [`#5441`](https://github.com/opengovsg/FormSG/pull/5441)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.42.1 to 5.44.0 in /shared [`#5440`](https://github.com/opengovsg/FormSG/pull/5440)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 5.42.1 to 5.43.0 [`#5439`](https://github.com/opengovsg/FormSG/pull/5439)
- chore(deps-dev): bump concurrently from 7.5.0 to 7.6.0 [`#5438`](https://github.com/opengovsg/FormSG/pull/5438)
- chore(deps-dev): bump stylelint-config-prettier from 9.0.3 to 9.0.4 [`#5428`](https://github.com/opengovsg/FormSG/pull/5428)
- chore(deps-dev): bump @typescript-eslint/parser from 5.42.1 to 5.43.0 in /shared [`#5394`](https://github.com/opengovsg/FormSG/pull/5394)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.209.0 to 3.213.0 [`#5427`](https://github.com/opengovsg/FormSG/pull/5427)
- fix(deps): bump jose from 4.10.4 to 4.11.0 [`#5418`](https://github.com/opengovsg/FormSG/pull/5418)
- chore(deps-dev): bump @babel/core from 7.19.6 to 7.20.2 [`#5420`](https://github.com/opengovsg/FormSG/pull/5420)
- fix(deps): bump express-rate-limit from 6.6.0 to 6.7.0 [`#5412`](https://github.com/opengovsg/FormSG/pull/5412)
- chore: merge release v6.18.0 into develop  [`#5410`](https://github.com/opengovsg/FormSG/pull/5410)
- fix(deps): bump moment-timezone from 0.5.38 to 0.5.39 [`#5413`](https://github.com/opengovsg/FormSG/pull/5413)
- fix(deps): bump aws-sdk from 2.1251.0 to 2.1255.0 [`#5415`](https://github.com/opengovsg/FormSG/pull/5415)
- fix(deps): bump loader-utils from 1.4.0 to 1.4.2 [`#5416`](https://github.com/opengovsg/FormSG/pull/5416)
- chore(deps-dev): bump eslint-plugin-jest from 27.1.3 to 27.1.5 [`#5414`](https://github.com/opengovsg/FormSG/pull/5414)
- chore: bump version to v6.19.0 [`f245c66`](https://github.com/opengovsg/FormSG/commit/f245c66f1dbb133429101574889e55b479591061)
- Merge pull request #5435 from opengovsg/release-al2 [`6023bac`](https://github.com/opengovsg/FormSG/commit/6023bac35189418bac8b1bb59cea53661df7fb76)

#### [v6.18.5](https://github.com/opengovsg/FormSG/compare/v6.18.4...v6.18.5)

> 28 November 2022

- fix: update field validators with more specific type guarantees [`#5468`](https://github.com/opengovsg/FormSG/pull/5468)
- build: hotfix release v6.18.4 [`#5470`](https://github.com/opengovsg/FormSG/pull/5470)
- chore: bump version to 6.18.5 [`d542ca3`](https://github.com/opengovsg/FormSG/commit/d542ca3ba7273ddb1de5aa3cf91bdcff057ead07)

#### [v6.18.4](https://github.com/opengovsg/FormSG/compare/v6.18.3...v6.18.4)

> 28 November 2022

- fix: correctly perform logic validation on MyInfo prefilled fields [`#5467`](https://github.com/opengovsg/FormSG/pull/5467)
- fix: trim dropdown option answer in backend and in angularjs frontend [`#5466`](https://github.com/opengovsg/FormSG/pull/5466)
- fix: release v6.18.3 [`#5459`](https://github.com/opengovsg/FormSG/pull/5459)
- chore: bump version to v6.18.4 [`fa4b57a`](https://github.com/opengovsg/FormSG/commit/fa4b57a6ff8ed0c5f0aced09733115c32bb2a8ce)

#### [v6.18.3](https://github.com/opengovsg/FormSG/compare/v6.18.2...v6.18.3)

> 25 November 2022

- fix: v.6.18.2: remove whitespace from dropdown validation and logic checks [`#5433`](https://github.com/opengovsg/FormSG/pull/5433)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs to 3.216.0 [`ac812ec`](https://github.com/opengovsg/FormSG/commit/ac812ecdd14b11f9500e3d95aa75050be40d8e24)
- chore: bump version to 6.18.3 [`d80889c`](https://github.com/opengovsg/FormSG/commit/d80889caebcf8fe9e42e6fd533c5d167e5b1bfdf)
- docs: add TODO for review after angular code removal [`e95231f`](https://github.com/opengovsg/FormSG/commit/e95231f08232ce0ace714b3763597a4e72784bd6)

#### [v6.18.2](https://github.com/opengovsg/FormSG/compare/v6.18.1...v6.18.2)

> 21 November 2022

- fix: v.6.18.1: only inject form metatags for public forms [`#5421`](https://github.com/opengovsg/FormSG/pull/5421)
- build: release v6.18.0 [`#5409`](https://github.com/opengovsg/FormSG/pull/5409)
- build: bump version to v6.18.1 [`b0e552b`](https://github.com/opengovsg/FormSG/commit/b0e552bafe4e29400c6b7215c7d1c01cc84f2e38)
- chore: bump version to 6.18.2 [`de890d6`](https://github.com/opengovsg/FormSG/commit/de890d6a5681356281fc1fdbe2612009b83963e0)
- fix: strip whitespace from dropdown validation and logic [`847bc08`](https://github.com/opengovsg/FormSG/commit/847bc0851b4dd50ef8e75ea6e48dd0f3c2fc642e)

#### [v6.18.1](https://github.com/opengovsg/FormSG/compare/v6.18.0...v6.18.1)

> 18 November 2022

- fix: only inject form metatags for public forms [`7890419`](https://github.com/opengovsg/FormSG/commit/7890419f3d69c4ffcb89e26e1e89c677d139727f)

#### [v6.18.0](https://github.com/opengovsg/FormSG/compare/v6.17.0...v6.18.0)

> 16 November 2022

- fix: remove beta for storage download, set max dim for image compression for 1024 [`#5408`](https://github.com/opengovsg/FormSG/pull/5408)
- chore(deps-dev): bump @types/lodash from 4.14.187 to 4.14.189 [`#5392`](https://github.com/opengovsg/FormSG/pull/5392)
- chore(deps-dev): bump @types/lodash from 4.14.188 to 4.14.189 in /shared [`#5395`](https://github.com/opengovsg/FormSG/pull/5395)
- chore(deps-dev): bump jest-mock-axios from 4.6.1 to 4.6.2 [`#5391`](https://github.com/opengovsg/FormSG/pull/5391)
- fix(deps): bump twilio from 3.83.0 to 3.83.2 [`#5393`](https://github.com/opengovsg/FormSG/pull/5393)
- docs: update README.md for node upgrade to v18 [`#5387`](https://github.com/opengovsg/FormSG/pull/5387)
- feat: use 2 nodemailer clients [`#5369`](https://github.com/opengovsg/FormSG/pull/5369)
- fix(deps): bump type-fest from 2.19.0 to 3.2.0 in /shared [`#5357`](https://github.com/opengovsg/FormSG/pull/5357)
- chore(deps-dev): bump eslint from 7.32.0 to 8.27.0 [`#5375`](https://github.com/opengovsg/FormSG/pull/5375)
- fix(deps): bump winston-cloudwatch from 4.0.1 to 6.1.1 [`#4962`](https://github.com/opengovsg/FormSG/pull/4962)
- chore(deps-dev): bump @opengovsg/mockpass from 2.9.4 to 3.0.3 [`#5381`](https://github.com/opengovsg/FormSG/pull/5381)
- fix: local dev [`#5379`](https://github.com/opengovsg/FormSG/pull/5379)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.204.0 to 3.209.0 [`#5378`](https://github.com/opengovsg/FormSG/pull/5378)
- fix: make custom field validations consistent between angular and react [`#5373`](https://github.com/opengovsg/FormSG/pull/5373)
- build: merge v6.17.0 back into develop [`#5371`](https://github.com/opengovsg/FormSG/pull/5371)
- fix(deps): bump aws-sdk from 2.1250.0 to 2.1251.0 [`#5374`](https://github.com/opengovsg/FormSG/pull/5374)
- build: release v6.17.0 [`#5370`](https://github.com/opengovsg/FormSG/pull/5370)
- chore: bump version to v6.18.0 [`7be05eb`](https://github.com/opengovsg/FormSG/commit/7be05eb7ac0de649587860bd32639acdeade2d6b)

#### [v6.17.0](https://github.com/opengovsg/FormSG/compare/v6.16.0...v6.17.0)

> 10 November 2022

- fix(deps): bump aws-sdk from 2.1249.0 to 2.1250.0 [`#5366`](https://github.com/opengovsg/FormSG/pull/5366)
- fix: revive pressing enter to request and submit OTP [`#5360`](https://github.com/opengovsg/FormSG/pull/5360)
- fix: augment admin logic form fields data with myinfo values [`#5364`](https://github.com/opengovsg/FormSG/pull/5364)
- chore(deps-dev): bump @types/lodash from 4.14.187 to 4.14.188 in /shared [`#5368`](https://github.com/opengovsg/FormSG/pull/5368)
- fix(deps): bump openid-client from 5.2.1 to 5.3.0 [`#5367`](https://github.com/opengovsg/FormSG/pull/5367)
- chore: upgrade to node 18 [`#5344`](https://github.com/opengovsg/FormSG/pull/5344)
- feat: add logging to capture SNS notification errors [`#5358`](https://github.com/opengovsg/FormSG/pull/5358)
- fix: add frontend and backend validation for empty field titles [`#5351`](https://github.com/opengovsg/FormSG/pull/5351)
- chore: merge release v6.16.0 into develop  [`#5347`](https://github.com/opengovsg/FormSG/pull/5347)
- fix(deps): bump loader-utils from 1.4.0 to 1.4.1 [`#5350`](https://github.com/opengovsg/FormSG/pull/5350)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.19 to 1.4.20 [`#5354`](https://github.com/opengovsg/FormSG/pull/5354)
- chore(deps-dev): bump @types/lodash from 4.14.187 to 4.14.188 in /shared [`#5356`](https://github.com/opengovsg/FormSG/pull/5356)
- fix(deps): bump aws-sdk from 2.1243.0 to 2.1249.0 [`#5353`](https://github.com/opengovsg/FormSG/pull/5353)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.201.0 to 3.204.0 [`#5352`](https://github.com/opengovsg/FormSG/pull/5352)
- chore: drop staging-alt2 as deployment target [`#5349`](https://github.com/opengovsg/FormSG/pull/5349)
- build: release v6.16.0 [`#5346`](https://github.com/opengovsg/FormSG/pull/5346)
- chore: bump version to v6.17.0 [`7c9557e`](https://github.com/opengovsg/FormSG/commit/7c9557e654107d82cb4d1d6ecf42cd9af4225fa7)

#### [v6.16.0](https://github.com/opengovsg/FormSG/compare/v6.15.0...v6.16.0)

> 8 November 2022

- feat: update contact email to support@form.gov.sg [`#5342`](https://github.com/opengovsg/FormSG/pull/5342)
- feat: make feedback compulsory for public respondents [`#5339`](https://github.com/opengovsg/FormSG/pull/5339)
- feat: allow entire form response to be viewed when printed [`#5341`](https://github.com/opengovsg/FormSG/pull/5341)
- ref: move meta tag images into static/images folder [`#5338`](https://github.com/opengovsg/FormSG/pull/5338)
- chore: merge release v6.15.0 into develop  [`#5337`](https://github.com/opengovsg/FormSG/pull/5337)
- build: release v6.15.0 [`#5334`](https://github.com/opengovsg/FormSG/pull/5334)
- chore: bump version to v6.16.0 [`ba14785`](https://github.com/opengovsg/FormSG/commit/ba147857c70de884c24e5db506d2b98582615a33)

#### [v6.15.0](https://github.com/opengovsg/FormSG/compare/v6.14.0...v6.15.0)

> 4 November 2022

- feat: add meta tags to react app [`#5272`](https://github.com/opengovsg/FormSG/pull/5272)
- fix(deps): bump dd-trace from 3.7.0 to 3.7.1 [`#5333`](https://github.com/opengovsg/FormSG/pull/5333)
- chore(deps-dev): bump babel-loader from 8.2.5 to 8.3.0 [`#5332`](https://github.com/opengovsg/FormSG/pull/5332)
- fix: decimal field validation allows 0 to be the min or max [`#5330`](https://github.com/opengovsg/FormSG/pull/5330)
- chore(deps-dev): bump @types/lodash from 4.14.186 to 4.14.187 [`#5326`](https://github.com/opengovsg/FormSG/pull/5326)
- chore: merge release v6.14.0 into develop  [`#5324`](https://github.com/opengovsg/FormSG/pull/5324)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.200.0 to 3.201.0 [`#5327`](https://github.com/opengovsg/FormSG/pull/5327)
- fix(deps): bump dd-trace from 3.6.0 to 3.7.0 [`#5328`](https://github.com/opengovsg/FormSG/pull/5328)
- build: release v6.14.0 [`#5323`](https://github.com/opengovsg/FormSG/pull/5323)
- chore: bump version to v6.15.0 [`56d3be5`](https://github.com/opengovsg/FormSG/commit/56d3be5674106b77e71bf8d242271e5c362f2489)

#### [v6.14.0](https://github.com/opengovsg/FormSG/compare/v6.13.0...v6.14.0)

> 2 November 2022

- fix: reorder feedback modal options [`#5322`](https://github.com/opengovsg/FormSG/pull/5322)
- fix: add frontend validation for duplicate Others [`#5319`](https://github.com/opengovsg/FormSG/pull/5319)
- fix: add multiline for dropdown items [`#5317`](https://github.com/opengovsg/FormSG/pull/5317)
- fix: fall through on conditional check if value is special others [`#5318`](https://github.com/opengovsg/FormSG/pull/5318)
- chore(deps-dev): bump @types/http-errors from 1.8.2 to 2.0.1 [`#5307`](https://github.com/opengovsg/FormSG/pull/5307)
- chore(deps-dev): bump @types/lodash from 4.14.186 to 4.14.187 in /shared [`#5309`](https://github.com/opengovsg/FormSG/pull/5309)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.199.0 to 3.200.0 [`#5308`](https://github.com/opengovsg/FormSG/pull/5308)
- fix(deps): bump @babel/runtime from 7.20.0 to 7.20.1 [`#5306`](https://github.com/opengovsg/FormSG/pull/5306)
- fix(deps): bump @sentry/browser from 7.15.0 to 7.17.3 [`#5305`](https://github.com/opengovsg/FormSG/pull/5305)
- ci: use federated role [`#5304`](https://github.com/opengovsg/FormSG/pull/5304)
- chore: merge release v6.13.0 into develop  [`#5298`](https://github.com/opengovsg/FormSG/pull/5298)
- build: release v6.13.0 [`#5297`](https://github.com/opengovsg/FormSG/pull/5297)
- chore: bump version to v6.14.0 [`598fb42`](https://github.com/opengovsg/FormSG/commit/598fb42dcc7da4d6d887c4cd4e5cf9f99d1c741d)

#### [v6.13.0](https://github.com/opengovsg/FormSG/compare/v6.12.0...v6.13.0)

> 1 November 2022

- feat: add sitemap.xml tnd robots.txt to react [`#5269`](https://github.com/opengovsg/FormSG/pull/5269)
- fix(deps): bump aws-sdk from 2.1235.0 to 2.1243.0 [`#5295`](https://github.com/opengovsg/FormSG/pull/5295)
- chore(deps-dev): bump @opengovsg/mockpass from 2.9.3 to 2.9.4 [`#5294`](https://github.com/opengovsg/FormSG/pull/5294)
- chore(deps-dev): bump @types/validator from 13.7.8 to 13.7.10 [`#5293`](https://github.com/opengovsg/FormSG/pull/5293)
- fix: add explicit type label for compressed file to ensure image upload validation works [`#5292`](https://github.com/opengovsg/FormSG/pull/5292)
- fix(deps): bump jose from 4.10.3 to 4.10.4 [`#5282`](https://github.com/opengovsg/FormSG/pull/5282)
- fix: prevent event default when enter [`#5175`](https://github.com/opengovsg/FormSG/pull/5175)
- feat: add dashboard row filtering by open/closed forms [`#5234`](https://github.com/opengovsg/FormSG/pull/5234)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.197.0 to 3.199.0 [`#5284`](https://github.com/opengovsg/FormSG/pull/5284)
- feat: add image compression for oversize image attachments [`#5287`](https://github.com/opengovsg/FormSG/pull/5287)
- feat: remove contact us link from app footer [`#5288`](https://github.com/opengovsg/FormSG/pull/5288)
- fix: endpage state is dirty when paragraph or buttonLink fields are undefined [`#5235`](https://github.com/opengovsg/FormSG/pull/5235)
- chore(deps-dev): bump core-js from 3.25.5 to 3.26.0 [`#5283`](https://github.com/opengovsg/FormSG/pull/5283)
- chore(deps-dev): bump @babel/plugin-transform-runtime from 7.19.1 to 7.19.6 [`#5275`](https://github.com/opengovsg/FormSG/pull/5275)
- feat: add retry/refresh when chunk loading fails [`#5270`](https://github.com/opengovsg/FormSG/pull/5270)
- feat: detect duplicates in radio and dropdown onblur [`#5253`](https://github.com/opengovsg/FormSG/pull/5253)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.192.0 to 3.197.0 [`#5276`](https://github.com/opengovsg/FormSG/pull/5276)
- fix(deps): bump @babel/runtime from 7.19.4 to 7.20.0 [`#5277`](https://github.com/opengovsg/FormSG/pull/5277)
- fix(deps): bump hot-shots from 9.2.0 to 9.3.0 [`#5274`](https://github.com/opengovsg/FormSG/pull/5274)
- fix(deps): bump dd-trace from 3.5.0 to 3.6.0 [`#5273`](https://github.com/opengovsg/FormSG/pull/5273)
- build: merge v6.12.0 into develop  [`#5268`](https://github.com/opengovsg/FormSG/pull/5268)
- build: release v6.12.0 [`#5267`](https://github.com/opengovsg/FormSG/pull/5267)
- chore: bump version to v6.13.0 [`5162d7e`](https://github.com/opengovsg/FormSG/commit/5162d7ecbf9dc61a21e1b76ac41465ab450807c9)
- feat: add mode option to editForm [`979e3ea`](https://github.com/opengovsg/FormSG/commit/979e3ea49077f89ae3360d3acf7e34f2bfdc5453)
- fix: use Mode from react-hook-form [`6458379`](https://github.com/opengovsg/FormSG/commit/645837922e0ee16de3ffba7c17884898ed70906f)

#### [v6.12.0](https://github.com/opengovsg/FormSG/compare/v6.11.0...v6.12.0)

> 27 October 2022

- fix: update feedback form submission conditional [`#5266`](https://github.com/opengovsg/FormSG/pull/5266)
- feat: set login state correctly between AngularJS and React, remove redundant /user calls [`#5257`](https://github.com/opengovsg/FormSG/pull/5257)
- fix: set feedback modal's focus to be on radio options [`#5260`](https://github.com/opengovsg/FormSG/pull/5260)
- fix(deps): bump twilio from 3.82.2 to 3.83.0 [`#5262`](https://github.com/opengovsg/FormSG/pull/5262)
- fix(deps): bump openid-client from 5.1.10 to 5.2.1 [`#5263`](https://github.com/opengovsg/FormSG/pull/5263)
- fix: add condition to submit bug report feedback form [`#5258`](https://github.com/opengovsg/FormSG/pull/5258)
- chore: merge release v6.11.0 into develop (round 2, merge) [`#5259`](https://github.com/opengovsg/FormSG/pull/5259)
- chore: merge release v6.11.0 into develop  [`#5255`](https://github.com/opengovsg/FormSG/pull/5255)
- build: release v6.11.0 [`#5254`](https://github.com/opengovsg/FormSG/pull/5254)
- chore: bump version to v6.12.0 [`6263ac6`](https://github.com/opengovsg/FormSG/commit/6263ac63a68a32c9855cbd93daa181b5814b6888)

#### [v6.11.0](https://github.com/opengovsg/FormSG/compare/v6.10.0...v6.11.0)

> 26 October 2022

- feat: correctly(?) upload sourcemaps for Datadog, again [`#5251`](https://github.com/opengovsg/FormSG/pull/5251)
- feat: add radio options to bug report form [`#5245`](https://github.com/opengovsg/FormSG/pull/5245)
- feat: hide builder row drag icon when drag is disabled [`#5252`](https://github.com/opengovsg/FormSG/pull/5252)
- feat: use media queries for `useIsMobile` hook [`#5250`](https://github.com/opengovsg/FormSG/pull/5250)
- build: merge v6.10.0 into develop [`#5249`](https://github.com/opengovsg/FormSG/pull/5249)
- chore(deps-dev): bump supertest from 6.3.0 to 6.3.1 [`#5248`](https://github.com/opengovsg/FormSG/pull/5248)
- build: release v6.10.0 [`#5246`](https://github.com/opengovsg/FormSG/pull/5246)
- feat: add radio feedback options [`f9460dc`](https://github.com/opengovsg/FormSG/commit/f9460dcc9604814ec2b4cce8e5bd3f539f4dae7a)
- feat: add form validation [`cc30a58`](https://github.com/opengovsg/FormSG/commit/cc30a58f524f0808ad9b92a844179a56cccd35a0)
- fix: inject radio options as props [`4677cfc`](https://github.com/opengovsg/FormSG/commit/4677cfcaf59f9e1676da8bbd23e8a661d1cfc3fd)

#### [v6.10.0](https://github.com/opengovsg/FormSG/compare/v6.9.0...v6.10.0)

> 25 October 2022

- feat: convert most link-buttons to real links [`#5233`](https://github.com/opengovsg/FormSG/pull/5233)
- feat: use lowercased string operations when setting/getting emails from db [`#5240`](https://github.com/opengovsg/FormSG/pull/5240)
- perf(Calendar): use `cuid` instead of `uuid` to generate Calendar classnames [`#5242`](https://github.com/opengovsg/FormSG/pull/5242)
- chore(deps-dev): bump concurrently from 7.4.0 to 7.5.0 [`#5238`](https://github.com/opengovsg/FormSG/pull/5238)
- fix(deps): bump jose from 4.10.0 to 4.10.3 [`#5237`](https://github.com/opengovsg/FormSG/pull/5237)
- chore(deps-dev): bump @babel/core from 7.19.3 to 7.19.6 [`#5236`](https://github.com/opengovsg/FormSG/pull/5236)
- fix: correctly filter 401 status responses in datadog RUM [`#5232`](https://github.com/opengovsg/FormSG/pull/5232)
- chore: merge release v6.9.0 into develop  [`#5231`](https://github.com/opengovsg/FormSG/pull/5231)
- build: release v6.9.0 [`#5228`](https://github.com/opengovsg/FormSG/pull/5228)
- chore: bump version to v6.10.0 [`0a24b49`](https://github.com/opengovsg/FormSG/commit/0a24b49f404c82d24f22195a721e738b8d073d45)

#### [v6.9.0](https://github.com/opengovsg/FormSG/compare/v6.8.1...v6.9.0)

> 21 October 2022

- fix: add empty string as a fallback for querystring [`#5230`](https://github.com/opengovsg/FormSG/pull/5230)
- fix: handle query strings in url hashes when doing angular redirect [`#5229`](https://github.com/opengovsg/FormSG/pull/5229)
- feat: update RUM sampleRate to match increased rollout percentage [`#5227`](https://github.com/opengovsg/FormSG/pull/5227)
- fix: change to stack for correct breadcrumb padding, correct text color [`#5226`](https://github.com/opengovsg/FormSG/pull/5226)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.190.0 to 3.192.0 [`#5224`](https://github.com/opengovsg/FormSG/pull/5224)
- feat: add breadcrumbs to admin form navbar [`#5190`](https://github.com/opengovsg/FormSG/pull/5190)
- build: use new CD pipeline to allow for datadog source maps, add cache control [`#5225`](https://github.com/opengovsg/FormSG/pull/5225)
- chore: merge release v6.8.1 into develop  [`#5222`](https://github.com/opengovsg/FormSG/pull/5222)
- fix: update RUM percentages to 65%, prevent feedback form submission if feedback is empty [`#5220`](https://github.com/opengovsg/FormSG/pull/5220)
- chore: merge release v6.8.0 into develop  [`#5221`](https://github.com/opengovsg/FormSG/pull/5221)
- chore: bump version to v6.9.0 [`8d66b8b`](https://github.com/opengovsg/FormSG/commit/8d66b8bf84d4e11b7f086214add6fba22e64770b)

#### [v6.8.1](https://github.com/opengovsg/FormSG/compare/v6.8.0...v6.8.1)

> 20 October 2022

- build: release v6.8.0 [`#5219`](https://github.com/opengovsg/FormSG/pull/5219)
- chore: bump version to v6.8.1 [`c4c24c9`](https://github.com/opengovsg/FormSG/commit/c4c24c91523f28419cb852cab45363347ef40696)
- fix: update rum percentages, prevent submission of feedback form if no feedback is typed [`a2ec4d7`](https://github.com/opengovsg/FormSG/commit/a2ec4d73ec788c834c3341d3636437f5162d8e90)

#### [v6.8.0](https://github.com/opengovsg/FormSG/compare/v6.7.2...v6.8.0)

> 20 October 2022

- feat: use MyInfo constants for title on MyInfo field creation [`#5218`](https://github.com/opengovsg/FormSG/pull/5218)
- feat: upload datadog source maps [`#5217`](https://github.com/opengovsg/FormSG/pull/5217)
- feat: record feedback ratings for instrumentation [`#5215`](https://github.com/opengovsg/FormSG/pull/5215)
- chore: merge release v6.7.2 into develop [`#5216`](https://github.com/opengovsg/FormSG/pull/5216)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.18 to 1.4.19 [`#5214`](https://github.com/opengovsg/FormSG/pull/5214)
- fix: inject correct MyInfo field titles in react [`#4696`](https://github.com/opengovsg/FormSG/pull/4696)
- fix: set inline display on all markdown links [`#5193`](https://github.com/opengovsg/FormSG/pull/5193)
- chore: merge release 6.7.1 into develop [`#5212`](https://github.com/opengovsg/FormSG/pull/5212)
- chore: merge release v6.7.0 back to develop [`#5208`](https://github.com/opengovsg/FormSG/pull/5208)
- chore(deps-dev): bump eslint-plugin-jest from 27.1.1 to 27.1.3 [`#5206`](https://github.com/opengovsg/FormSG/pull/5206)
- chore: bump version to v6.8.0 [`73cd667`](https://github.com/opengovsg/FormSG/commit/73cd667d3d5884c2559cd57b4209f6146b6a0c6c)

#### [v6.7.2](https://github.com/opengovsg/FormSG/compare/v6.7.1...v6.7.2)

> 19 October 2022

- chore(deps-dev): bump eslint-plugin-jest from 27.1.1 to 27.1.3 [`#5206`](https://github.com/opengovsg/FormSG/pull/5206)
- fix: update RUM sample rate percentages [`#5211`](https://github.com/opengovsg/FormSG/pull/5211)
- chore: copy changes to MyInfo fields [`4acc99a`](https://github.com/opengovsg/FormSG/commit/4acc99a294bee8eca9efe697313dc98b650fe148)
- chore: revert values for myinfo field types [`ab49f6a`](https://github.com/opengovsg/FormSG/commit/ab49f6a16d904321937436ac1803ec67d5cd8c07)
- fix: switch reference for MyInfo edit drawer titles and field titles [`d674e8e`](https://github.com/opengovsg/FormSG/commit/d674e8e8de7148e9b77dbcdf93f54e81274f7bd5)

#### [v6.7.1](https://github.com/opengovsg/FormSG/compare/v6.7.0...v6.7.1)

> 19 October 2022

- build: re-release v6.7.0 with correct package version [`#5209`](https://github.com/opengovsg/FormSG/pull/5209)
- build: release v6.7.0 [`#5207`](https://github.com/opengovsg/FormSG/pull/5207)
- chore: bump version to v6.7.1 [`151dc3e`](https://github.com/opengovsg/FormSG/commit/151dc3e40b3516744a47f6d8fbe1c274fb60366b)
- chore: reduce RUM sampling percentage to 15% [`f3d6737`](https://github.com/opengovsg/FormSG/commit/f3d673741a3ef779f9691bb560dfc1b41228879d)

#### [v6.7.0](https://github.com/opengovsg/FormSG/compare/v6.6.1...v6.7.0)

> 19 October 2022

- feat: get better sort (and highlighting) in dropdown searches [`#5192`](https://github.com/opengovsg/FormSG/pull/5192)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.17 to 1.4.18 [`#5204`](https://github.com/opengovsg/FormSG/pull/5204)
- feat: add frontend app versioning to datadog RUM [`#5191`](https://github.com/opengovsg/FormSG/pull/5191)
- fix(deps): bump moment-timezone from 0.5.37 to 0.5.38 [`#5202`](https://github.com/opengovsg/FormSG/pull/5202)
- fix(deps): bump aws-sdk from 2.1231.0 to 2.1235.0 [`#5200`](https://github.com/opengovsg/FormSG/pull/5200)
- chore(deps-dev): bump regenerator from 0.14.4 to 0.14.9 [`#5199`](https://github.com/opengovsg/FormSG/pull/5199)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.186.0 to 3.190.0 [`#5198`](https://github.com/opengovsg/FormSG/pull/5198)
- chore(deps-dev): bump @playwright/test from 1.27.0 to 1.27.1 [`#5197`](https://github.com/opengovsg/FormSG/pull/5197)
- fix(deps): bump fp-ts from 2.12.3 to 2.13.1 [`#5196`](https://github.com/opengovsg/FormSG/pull/5196)
- chore(deps-dev): bump @types/validator from 13.7.7 to 13.7.8 [`#5194`](https://github.com/opengovsg/FormSG/pull/5194)
- test: add login e2e tests with Playwright for React client, update build script [`#5135`](https://github.com/opengovsg/FormSG/pull/5135)
- feat: prevent benign frontend errors from being sent to datadog RUM [`#5188`](https://github.com/opengovsg/FormSG/pull/5188)
- chore: merge release 6.6.1 into develop [`#5189`](https://github.com/opengovsg/FormSG/pull/5189)
- fix: inject RUM session IDs into feedback form [`#5187`](https://github.com/opengovsg/FormSG/pull/5187)
- chore: merge release 6.6.0 back to develop  [`#5184`](https://github.com/opengovsg/FormSG/pull/5184)
- chore: bump version to v6.7.0 [`9920ff0`](https://github.com/opengovsg/FormSG/commit/9920ff0ef2ff1a0d930d3262c0c4a87bad33dec2)

#### [v6.6.1](https://github.com/opengovsg/FormSG/compare/v6.6.0...v6.6.1)

> 18 October 2022

- build: release v6.6.0 [`#5182`](https://github.com/opengovsg/FormSG/pull/5182)
- chore: bump version to v6.6.1 [`04b4092`](https://github.com/opengovsg/FormSG/commit/04b4092333d2cde1cb0e75092e7d89d12b374826)
- fix: insert rum session id [`ad404bb`](https://github.com/opengovsg/FormSG/commit/ad404bb551fe530d6d96cd59d27554ae3d9bf8ff)
- fix: update rumSessionId field with the url to the replay [`0700099`](https://github.com/opengovsg/FormSG/commit/0700099a14fa3da03e8c519709f063c1b69b917f)

#### [v6.6.0](https://github.com/opengovsg/FormSG/compare/v6.5.1...v6.6.0)

> 18 October 2022

- chore: update RUM percentages for 10% rollout [`#5181`](https://github.com/opengovsg/FormSG/pull/5181)
- chore: merge release 6.5.1 back to develop [`#5180`](https://github.com/opengovsg/FormSG/pull/5180)
- fix(deps): bump opossum from 6.4.0 to 7.0.0 [`#5169`](https://github.com/opengovsg/FormSG/pull/5169)
- fix: remove "This field is required" from Home Number field preview [`#5176`](https://github.com/opengovsg/FormSG/pull/5176)
- chore(deps): bump @xmldom/xmldom from 0.7.5 to 0.7.6 in /frontend [`#5179`](https://github.com/opengovsg/FormSG/pull/5179)
- fix(deps): bump @xmldom/xmldom from 0.7.5 to 0.7.6 [`#5178`](https://github.com/opengovsg/FormSG/pull/5178)
- build: patch release v6.5.1 [`#5173`](https://github.com/opengovsg/FormSG/pull/5173)
- chore: bump version to v6.6.0 [`556d727`](https://github.com/opengovsg/FormSG/commit/556d727ce5dd11fd958ff9553856ee1c96002626)

#### [v6.5.1](https://github.com/opengovsg/FormSG/compare/v6.5.0...v6.5.1)

> 14 October 2022

- feat: separate admin and public environment switch [`#5172`](https://github.com/opengovsg/FormSG/pull/5172)
- fix: add myinfo attribute to parsed responses if MyInfo field [`#5170`](https://github.com/opengovsg/FormSG/pull/5170)
- chore(deps-dev): bump @opengovsg/mockpass from 2.9.2 to 2.9.3 [`#5168`](https://github.com/opengovsg/FormSG/pull/5168)
- fix: add correct parsing for myinfo dates [`#5166`](https://github.com/opengovsg/FormSG/pull/5166)
- feat: use env vars for threshold at which to remove switch-to-angular option [`#5150`](https://github.com/opengovsg/FormSG/pull/5150)
- chore: merge release 6.5.0 back to develop [`#5164`](https://github.com/opengovsg/FormSG/pull/5164)
- feat: add pointer cursor to admin environment switch button [`#5133`](https://github.com/opengovsg/FormSG/pull/5133)
- build: release v6.5.0 [`#5149`](https://github.com/opengovsg/FormSG/pull/5149)
- chore: bump version to v6.5.1 [`4c963e2`](https://github.com/opengovsg/FormSG/commit/4c963e26b418102d001daa06bd957a9a21a43680)

#### [v6.5.0](https://github.com/opengovsg/FormSG/compare/v6.4.0...v6.5.0)

> 13 October 2022

- fix: update toasts for non-input fields, design and logic, remove steppers from form limit toggle [`#5115`](https://github.com/opengovsg/FormSG/pull/5115)
- feat: add react-specific env var banners, grey out private form rows [`#5148`](https://github.com/opengovsg/FormSG/pull/5148)
- fix: add link to guide for myinfo e-service id [`#5134`](https://github.com/opengovsg/FormSG/pull/5134)
- fix(client): correctly display transfer ownership error from the server [`#5146`](https://github.com/opengovsg/FormSG/pull/5146)
- fix(deps): bump libphonenumber-js from 1.10.13 to 1.10.14 [`#5145`](https://github.com/opengovsg/FormSG/pull/5145)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.185.0 to 3.186.0 [`#5144`](https://github.com/opengovsg/FormSG/pull/5144)
- chore(deps-dev): bump csv-parse from 5.3.0 to 5.3.1 [`#5142`](https://github.com/opengovsg/FormSG/pull/5142)
- fix(deps): bump libphonenumber-js from 1.10.13 to 1.10.14 in /shared [`#5143`](https://github.com/opengovsg/FormSG/pull/5143)
- fix(deps): bump dd-trace from 3.4.0 to 3.5.0 [`#5141`](https://github.com/opengovsg/FormSG/pull/5141)
- chore: merge release v6.4.0 back to develop [`#5140`](https://github.com/opengovsg/FormSG/pull/5140)
- build: release v6.4.0 [`#5139`](https://github.com/opengovsg/FormSG/pull/5139)
- chore: bump version to v6.5.0 [`180859c`](https://github.com/opengovsg/FormSG/commit/180859c3bd24ea309f5c5ec34dc94b50913927a1)

#### [v6.4.0](https://github.com/opengovsg/FormSG/compare/v6.3.0...v6.4.0)

> 12 October 2022

- build: merge release 6.3.0 into develop [`#5131`](https://github.com/opengovsg/FormSG/pull/5131)
- fix(client): fix logic multiselection dropdown from not showing [`#5137`](https://github.com/opengovsg/FormSG/pull/5137)
- fix(react): use string comparison for non-number equality checks [`#5138`](https://github.com/opengovsg/FormSG/pull/5138)
- build: release v6.3.0 [`#5130`](https://github.com/opengovsg/FormSG/pull/5130)
- chore: bump version to v6.4.0 [`fef85e1`](https://github.com/opengovsg/FormSG/commit/fef85e103594756a9e60a1708c48ce9c029c2e56)

#### [v6.3.0](https://github.com/opengovsg/FormSG/compare/v6.2.1...v6.3.0)

> 12 October 2022

- build: merge v6.2.1 into develop [`#5129`](https://github.com/opengovsg/FormSG/pull/5129)
- fix: ui admin cookie gets samesite=lax [`#5128`](https://github.com/opengovsg/FormSG/pull/5128)
- fix: admin navbar links open in new tab [`#5125`](https://github.com/opengovsg/FormSG/pull/5125)
- fix: add option 2 to radio, checkbox and dropdown options [`#5127`](https://github.com/opengovsg/FormSG/pull/5127)
- fix: updates to thank you page [`#5119`](https://github.com/opengovsg/FormSG/pull/5119)
- build: merge release v6.2.0 into develop [`#5120`](https://github.com/opengovsg/FormSG/pull/5120)
- build: release v6.2.0 [`#5118`](https://github.com/opengovsg/FormSG/pull/5118)
- chore: bump version to v6.3.0 [`9f157af`](https://github.com/opengovsg/FormSG/commit/9f157af87146b3c96824a9cfd30693486e6e7808)

#### [v6.2.1](https://github.com/opengovsg/FormSG/compare/v6.2.0...v6.2.1)

> 12 October 2022

- chore: bump version to v6.2.1 [`ca3e7d2`](https://github.com/opengovsg/FormSG/commit/ca3e7d23d4e67fc223ba8653fdd2f08c75f09a6b)
- fix: ui admin cookie gets samesite=lax [`78c1cc5`](https://github.com/opengovsg/FormSG/commit/78c1cc5504cebf1ab8713dabf5f489bdabddb560)

#### [v6.2.0](https://github.com/opengovsg/FormSG/compare/v6.1.0...v6.2.0)

> 12 October 2022

- feat: update copy for the 'submit other responses' button [`#5117`](https://github.com/opengovsg/FormSG/pull/5117)
- fix: set staletime to 0 for response count, feedback and free SMS queries [`#5116`](https://github.com/opengovsg/FormSG/pull/5116)
- perf(v2): use modified version of useMeasure to prevent choppy animation [`#5079`](https://github.com/opengovsg/FormSG/pull/5079)
- fix: misc builder fixes for builder tool and public forms, add MarkdownText component [`#5105`](https://github.com/opengovsg/FormSG/pull/5105)
- feat: move thank you page into its own sidebar tab [`#5073`](https://github.com/opengovsg/FormSG/pull/5073)
- chore(deps-dev): bump @babel/preset-env from 7.19.3 to 7.19.4 [`#5103`](https://github.com/opengovsg/FormSG/pull/5103)
- fix: add transformAllIsoStringsToDate step on form preview dto [`#5110`](https://github.com/opengovsg/FormSG/pull/5110)
- fix(client): remove duplicate selectable date field in Builder drawer [`#5111`](https://github.com/opengovsg/FormSG/pull/5111)
- fix: update form guide links [`#5109`](https://github.com/opengovsg/FormSG/pull/5109)
- fix: update what's new [`#5107`](https://github.com/opengovsg/FormSG/pull/5107)
- build(deps): bump ansi-regex, ansi-regex and ansi-regex in /frontend [`#5098`](https://github.com/opengovsg/FormSG/pull/5098)
- fix(deps): bump nan from 2.16.0 to 2.17.0 [`#5102`](https://github.com/opengovsg/FormSG/pull/5102)
- build: merge release 6.1.0 into develop [`#5100`](https://github.com/opengovsg/FormSG/pull/5100)
- fix(deps): bump @babel/runtime from 7.19.0 to 7.19.4 [`#5101`](https://github.com/opengovsg/FormSG/pull/5101)
- fix(deps): bump neverthrow from 5.0.0 to 5.0.1 [`#5099`](https://github.com/opengovsg/FormSG/pull/5099)
- fix(deps): bump @sentry/browser from 7.14.2 to 7.15.0 [`#5095`](https://github.com/opengovsg/FormSG/pull/5095)
- feat: do not show react landing page if redirecting to angularjs [`#5078`](https://github.com/opengovsg/FormSG/pull/5078)
- feat: replace inter.css with inter-ui package [`#5072`](https://github.com/opengovsg/FormSG/pull/5072)
- build: release v6.1.0 [`#5097`](https://github.com/opengovsg/FormSG/pull/5097)
- chore: bump version to v6.2.0 [`de00bc4`](https://github.com/opengovsg/FormSG/commit/de00bc4414caca4c75dccad250dcb59045186c6c)

#### [v6.1.0](https://github.com/opengovsg/FormSG/compare/v6.0.0...v6.1.0)

> 11 October 2022

- fix: update builder drawer design [`#5065`](https://github.com/opengovsg/FormSG/pull/5065)
- fix: update checkbox and radio others copy [`#5077`](https://github.com/opengovsg/FormSG/pull/5077)
- feat(express): return http error as-is [`#5093`](https://github.com/opengovsg/FormSG/pull/5093)
- build: merge release v6.0.0 into develop [`#5092`](https://github.com/opengovsg/FormSG/pull/5092)
- fix(deps): bump abortcontroller-polyfill from 1.7.3 to 1.7.5 [`#5094`](https://github.com/opengovsg/FormSG/pull/5094)
- chore: remove the double build-step for EB deployment [`#5088`](https://github.com/opengovsg/FormSG/pull/5088)
- perf: instrument email submission controller with datadog traces [`#5019`](https://github.com/opengovsg/FormSG/pull/5019)
- fix: harden ssh server [`#5087`](https://github.com/opengovsg/FormSG/pull/5087)
- fix(deps): bump aws-sdk from 2.1230.0 to 2.1231.0 [`#5084`](https://github.com/opengovsg/FormSG/pull/5084)
- fix(deps): bump express from 4.18.1 to 4.18.2 [`#5081`](https://github.com/opengovsg/FormSG/pull/5081)
- fix(deps): bump dd-trace from 3.3.1 to 3.4.0 [`#5082`](https://github.com/opengovsg/FormSG/pull/5082)
- fix(deps): bump bcrypt from 5.0.1 to 5.1.0 [`#5076`](https://github.com/opengovsg/FormSG/pull/5076)
- fix(deps): bump body-parser from 1.20.0 to 1.20.1 [`#5075`](https://github.com/opengovsg/FormSG/pull/5075)
- fix(deps): bump @sentry/browser from 7.14.1 to 7.14.2 [`#5074`](https://github.com/opengovsg/FormSG/pull/5074)
- chore(ci): update chromatic workflow to ignore non-frontend directory changes [`#5070`](https://github.com/opengovsg/FormSG/pull/5070)
- fix(deps): bump nan from 2.15.0 to 2.16.0 [`#5067`](https://github.com/opengovsg/FormSG/pull/5067)
- chore(ci): remove redundant rules in mergify config [`#5069`](https://github.com/opengovsg/FormSG/pull/5069)
- fix(deps): bump twilio from 3.82.1 to 3.82.2 [`#5049`](https://github.com/opengovsg/FormSG/pull/5049)
- chore(ci): update PR semantic checker workflow, mergify config [`#5066`](https://github.com/opengovsg/FormSG/pull/5066)
- chore(ci): set default working directory of chromatic workflow [`#5051`](https://github.com/opengovsg/FormSG/pull/5051)
- fix(deps): bump csv-string from 4.1.0 to 4.1.1 [`#5048`](https://github.com/opengovsg/FormSG/pull/5048)
- feat: date picker revamp [`#4855`](https://github.com/opengovsg/FormSG/pull/4855)
- fix: change design drawer copy [`#5038`](https://github.com/opengovsg/FormSG/pull/5038)
- fix: change sidebar copy [`#5039`](https://github.com/opengovsg/FormSG/pull/5039)
- chore(deps-dev): bump core-js from 3.25.4 to 3.25.5 [`#5046`](https://github.com/opengovsg/FormSG/pull/5046)
- fix(v2): correct padding in form not found error page [`#4942`](https://github.com/opengovsg/FormSG/pull/4942)
- lint: fix lint issues [`#5045`](https://github.com/opengovsg/FormSG/pull/5045)
- chore(deps-dev): bump eslint-plugin-jest from 27.0.4 to 27.1.1 [`#5041`](https://github.com/opengovsg/FormSG/pull/5041)
- fix(deps): bump aws-sdk from 2.1229.0 to 2.1230.0 [`#5042`](https://github.com/opengovsg/FormSG/pull/5042)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.181.0 to 3.185.0 [`#5043`](https://github.com/opengovsg/FormSG/pull/5043)
- chore(ci): conditionally run CI/CD pipeline only on changes in relevant paths [`#5044`](https://github.com/opengovsg/FormSG/pull/5044)
- chore(deps-dev): bump supertest from 6.2.4 to 6.3.0 [`#5011`](https://github.com/opengovsg/FormSG/pull/5011)
- fix(deps): bump aws-sdk from 2.1227.0 to 2.1229.0 [`#5030`](https://github.com/opengovsg/FormSG/pull/5030)
- build: release v6.0.0 [`#5036`](https://github.com/opengovsg/FormSG/pull/5036)
- chore: bump version to v6.1.0 [`6e01bee`](https://github.com/opengovsg/FormSG/commit/6e01beeef458c4d97d3d9eeb0fc04eabdbcce143)

### [v6.0.0](https://github.com/opengovsg/FormSG/compare/v5.74.0...v6.0.0)

> 5 October 2022

- fix: run npm audit fix --production [`#5035`](https://github.com/opengovsg/FormSG/pull/5035)
- chore: remove dependabot triggers for react /frontend directory [`#5031`](https://github.com/opengovsg/FormSG/pull/5031)
- feat: form-v2/develop branch into develop [`#5018`](https://github.com/opengovsg/FormSG/pull/5018)
- feat: add rate limit to verification endpoints too [`#5020`](https://github.com/opengovsg/FormSG/pull/5020)
- chore(v2): misc build pipeline updates in preparation for merging into main branch [`#5010`](https://github.com/opengovsg/FormSG/pull/5010)
- fix: correct URL of billing page in AngularJS [`#5007`](https://github.com/opengovsg/FormSG/pull/5007)
- feat: bunch of table field (a11y) improvements, misc public form fixes [`#4980`](https://github.com/opengovsg/FormSG/pull/4980)
- fix(v2): add link to form guide in form builder [`#4960`](https://github.com/opengovsg/FormSG/pull/4960)
- fix(deps): bump @sentry/browser from 7.14.0 to 7.14.1 [`#5001`](https://github.com/opengovsg/FormSG/pull/5001)
- fix(v2): align delete column button with label in table edit drawer, make Twilio credential delete a button [`#4990`](https://github.com/opengovsg/FormSG/pull/4990)
- feat(v2): add clearer a11y help text to verifiable fields, add verified styling [`#4973`](https://github.com/opengovsg/FormSG/pull/4973)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.180.0 to 3.181.0 [`#4994`](https://github.com/opengovsg/FormSG/pull/4994)
- chore(deps-dev): bump core-js from 3.25.3 to 3.25.4 [`#4995`](https://github.com/opengovsg/FormSG/pull/4995)
- build: merge release 5.74.0 into v2/develop [`#4999`](https://github.com/opengovsg/FormSG/pull/4999)
- build: merge release 5.74.0 into develop [`#4998`](https://github.com/opengovsg/FormSG/pull/4998)
- build: release v5.74.0 [`#4996`](https://github.com/opengovsg/FormSG/pull/4996)
- fix: set list forms position to relative [`#4989`](https://github.com/opengovsg/FormSG/pull/4989)
- fix(v2): upgrade chromium to 102.0.5005.182-r0 [`#4988`](https://github.com/opengovsg/FormSG/pull/4988)
- fix(v2): add padding between form fields [`#4965`](https://github.com/opengovsg/FormSG/pull/4965)
- feat: add extra aria text to denote the end of the form [`#4977`](https://github.com/opengovsg/FormSG/pull/4977)
- fix(v2): update react dev proxy port to port 5001, fix invalid dom tag nesting  [`#4976`](https://github.com/opengovsg/FormSG/pull/4976)
- fix(v2): extend empty workspace flexbox to fill screen [`#4964`](https://github.com/opengovsg/FormSG/pull/4964)
- feat(v2): add single quote to CSV output [`#4950`](https://github.com/opengovsg/FormSG/pull/4950)
- build: merge release 5.73.0 into v2/develop [`#4967`](https://github.com/opengovsg/FormSG/pull/4967)
- perf(v2): narrow slice selection and remove memo [`#4926`](https://github.com/opengovsg/FormSG/pull/4926)
- chore: update docker tooling for local dev [`#4611`](https://github.com/opengovsg/FormSG/pull/4611)
- fix: reset with empty string on deletion of twilio credentials. [`#4958`](https://github.com/opengovsg/FormSG/pull/4958)
- fix(v2): change verification copy for email and mobile [`#4918`](https://github.com/opengovsg/FormSG/pull/4918)
- feat: improve a11y of SwitchEnvMessage, add inline flow to button [`#4959`](https://github.com/opengovsg/FormSG/pull/4959)
- fix(v2): close modal when removing self as collaborator [`#4957`](https://github.com/opengovsg/FormSG/pull/4957)
- fix(v2): allow maximum rows for table fields to be optional [`#4945`](https://github.com/opengovsg/FormSG/pull/4945)
- fix(v2): fix radio aria-required inconsistency [`#4925`](https://github.com/opengovsg/FormSG/pull/4925)
- fix(v2): add better a11y to dropdown fields [`#4922`](https://github.com/opengovsg/FormSG/pull/4922)
- feat: add logout to public form header on submission end page (if auth'd), pass colorscheme to endpage [`#4698`](https://github.com/opengovsg/FormSG/pull/4698)
- feat: add patch-package to remove `required` prop in useFormControl [`#4916`](https://github.com/opengovsg/FormSG/pull/4916)
- feat: read out submission confirmation for screen readers on success [`#4917`](https://github.com/opengovsg/FormSG/pull/4917)
- fix(a11y): improvements to radio, checkbox and form labels, refactor rating to reduce screen reader garbage [`#4908`](https://github.com/opengovsg/FormSG/pull/4908)
- chore: merge release v5.72.0 (from develop) to v2 [`#4914`](https://github.com/opengovsg/FormSG/pull/4914)
- feat(form-v2): copy paste emails into tags [`#4833`](https://github.com/opengovsg/FormSG/pull/4833)
- feat(a11y): update aria-labels for icons used in public forms [`#4894`](https://github.com/opengovsg/FormSG/pull/4894)
- fix(PublicSwitchEnvMessage): remove nested &lt;p/&gt; tags [`#4895`](https://github.com/opengovsg/FormSG/pull/4895)
- feat(v2): update landing page copy [`#4814`](https://github.com/opengovsg/FormSG/pull/4814)
- fix: singpass decryption bug [`#4888`](https://github.com/opengovsg/FormSG/pull/4888)
- feat(v2): add options placeholder text for EditRadio/Checkbox, add stories [`#4807`](https://github.com/opengovsg/FormSG/pull/4807)
- chore(v2): update to zustand 4 [`#4885`](https://github.com/opengovsg/FormSG/pull/4885)
- feat: add myinfo error toast [`#4874`](https://github.com/opengovsg/FormSG/pull/4874)
- feat(v2): use webkit-fill-available fallback on instead of 100vh (on browsers that support it) [`#4860`](https://github.com/opengovsg/FormSG/pull/4860)
- fix(v2): misc ui fixes when drawer is narrow [`#4835`](https://github.com/opengovsg/FormSG/pull/4835)
- fix(a11y): add better aria labels for yes/no components [`#4876`](https://github.com/opengovsg/FormSG/pull/4876)
- build: port v5.71.0 into form-v2/develop [`#4879`](https://github.com/opengovsg/FormSG/pull/4879)
- feat(a11y): improvements to attachment field [`#4873`](https://github.com/opengovsg/FormSG/pull/4873)
- fix(v2): update hashbang routing [`#4843`](https://github.com/opengovsg/FormSG/pull/4843)
- fix(v2): responsive layouts based on width of drawer [`#4836`](https://github.com/opengovsg/FormSG/pull/4836)
- Revert "feat: preload inter fonts from app directory in storybook preview-head (#4458)" [`#4859`](https://github.com/opengovsg/FormSG/pull/4859)
- feat(v2): add navigation prompt modal when navigating away during submission download [`#4794`](https://github.com/opengovsg/FormSG/pull/4794)
- fix(a11y): improve section and form instructions focus a11y [`#4857`](https://github.com/opengovsg/FormSG/pull/4857)
- test: extend test timeout to 15s [`#4852`](https://github.com/opengovsg/FormSG/pull/4852)
- fix(a11y): start page, inline message and public switch message [`#4850`](https://github.com/opengovsg/FormSG/pull/4850)
- fix(form-v2): change toast copy for storage mode form activation [`#4849`](https://github.com/opengovsg/FormSG/pull/4849)
- fix: update copy [`#4844`](https://github.com/opengovsg/FormSG/pull/4844)
- fix: non-existent dates and open ended date range [`#4832`](https://github.com/opengovsg/FormSG/pull/4832)
- style: reduce modal's default margin-y to 4rem from 8rem [`#4826`](https://github.com/opengovsg/FormSG/pull/4826)
- feat(v2): move settings tabs for mobile to left side [`#4815`](https://github.com/opengovsg/FormSG/pull/4815)
- style: fix padding for form fields [`#4810`](https://github.com/opengovsg/FormSG/pull/4810)
- fix(v2): fix padding between log in page buttons [`#4831`](https://github.com/opengovsg/FormSG/pull/4831)
- fix(v2): filter email recipients in settings page before mutation [`#4827`](https://github.com/opengovsg/FormSG/pull/4827)
- fix: set default behavior for NumberInput to not focus on clicking steppers [`#4840`](https://github.com/opengovsg/FormSG/pull/4840)
- fix(v2): improve copy for collaborator error and webhook retry toasts, remove public form desync [`#4829`](https://github.com/opengovsg/FormSG/pull/4829)
- feat(v2): enable refetch on mount for storage responses [`#4821`](https://github.com/opengovsg/FormSG/pull/4821)
- fix(v2): add 'Others' to radio field in logic creation [`#4830`](https://github.com/opengovsg/FormSG/pull/4830)
- feat: add What's New epic feature [`#4591`](https://github.com/opengovsg/FormSG/pull/4591)
- fix: update form footer padding and margins [`#4817`](https://github.com/opengovsg/FormSG/pull/4817)
- chore(v2): remove partytown [`#4816`](https://github.com/opengovsg/FormSG/pull/4816)
- feat: call feedback download endpoint [`#4677`](https://github.com/opengovsg/FormSG/pull/4677)
- feat: lock individual response navbar, fix mobile view for individual responses, add verified label to verified question labels [`#4812`](https://github.com/opengovsg/FormSG/pull/4812)
- fix(v2): handle null errors for table fields [`#4798`](https://github.com/opengovsg/FormSG/pull/4798)
- feat(v2): hide react switch banner on AngularJS [`#4805`](https://github.com/opengovsg/FormSG/pull/4805)
- feat(v2): highlight response table row on hover [`#4808`](https://github.com/opengovsg/FormSG/pull/4808)
- fix: add numerical comparison for decimal equality in logic [`#4802`](https://github.com/opengovsg/FormSG/pull/4802)
- fix(v2): fix redirection between React and Angular apps [`#4801`](https://github.com/opengovsg/FormSG/pull/4801)
- feat: add tooltip description to field actions [`#4789`](https://github.com/opengovsg/FormSG/pull/4789)
- fix(v2): fix render bug in delete field modal, misc builder improvements [`#4791`](https://github.com/opengovsg/FormSG/pull/4791)
- build: merge release 5.70.0 into v2/develop [`#4797`](https://github.com/opengovsg/FormSG/pull/4797)
- feat(v2): migrate remaining Google Analytics 4 events [`#4665`](https://github.com/opengovsg/FormSG/pull/4665)
- feat: add navigation confirmation when builder fields are dirty [`#4670`](https://github.com/opengovsg/FormSG/pull/4670)
- fix(v2): use Portals instead of setting arbitrary zIndices [`#4777`](https://github.com/opengovsg/FormSG/pull/4777)
- fix(v2): incorrect dropdown options positioning on iOS Safari when the keyboard is open [`#4778`](https://github.com/opengovsg/FormSG/pull/4778)
- chore: copy changes [`#4664`](https://github.com/opengovsg/FormSG/pull/4664)
- fix: set cookie expiration to 12 months [`#4788`](https://github.com/opengovsg/FormSG/pull/4788)
- fix(v2): add leading zero validation to decimal fields [`#4697`](https://github.com/opengovsg/FormSG/pull/4697)
- feat: remove special touch handling on Tooltip component [`#4769`](https://github.com/opengovsg/FormSG/pull/4769)
- fix(v2): update workspace design [`#4673`](https://github.com/opengovsg/FormSG/pull/4673)
- fix: add navbar to billing page, fix misc css issues, modal popout conditionals [`#4685`](https://github.com/opengovsg/FormSG/pull/4685)
- feat: update `react-testing-library` to v14.4.3 [`#4782`](https://github.com/opengovsg/FormSG/pull/4782)
- feat: add question titles to delete form modal, conditional logic [`#4705`](https://github.com/opengovsg/FormSG/pull/4705)
- fix(form-v2): add http protocol [`#4779`](https://github.com/opengovsg/FormSG/pull/4779)
- chore: merge release v5.69.0 into form-v2/develop [`#4775`](https://github.com/opengovsg/FormSG/pull/4775)
- feat(v2): prevent attachment field duplication if size limit exceeded, add toasts for duplication [`#4699`](https://github.com/opengovsg/FormSG/pull/4699)
- fix: remove overflow prop to allow for correct drag and drop actions [`#4695`](https://github.com/opengovsg/FormSG/pull/4695)
- fix(form-v2): add prop to disable date select [`#4700`](https://github.com/opengovsg/FormSG/pull/4700)
- feat(v2): download attachments as ZIP from individual response page [`#4672`](https://github.com/opengovsg/FormSG/pull/4672)
- feat(v2): add env var banners to admin and public form pages [`#4610`](https://github.com/opengovsg/FormSG/pull/4610)
- fix: make emergency contact modal phone number editable again [`#4686`](https://github.com/opengovsg/FormSG/pull/4686)
- fix: reload form on logout [`#4682`](https://github.com/opengovsg/FormSG/pull/4682)
- feat: remove default value on Mobile field admin form preview [`#4684`](https://github.com/opengovsg/FormSG/pull/4684)
- fix(v2): fix if/then show fields logic for number/decimal fields [`#4674`](https://github.com/opengovsg/FormSG/pull/4674)
- fix(form-v2): change sign out to log out [`#4679`](https://github.com/opengovsg/FormSG/pull/4679)
- feat(v2): add and use NavigationTabs template components for admin form tab navigation [`#4601`](https://github.com/opengovsg/FormSG/pull/4601)
- feat(v2): always enable e-service id box in auth settings [`#4576`](https://github.com/opengovsg/FormSG/pull/4576)
- fix: set addMoreFields derived value so useEffect is stable [`#4669`](https://github.com/opengovsg/FormSG/pull/4669)
- feat(v2): add better error messages for submission and network errors  [`#4615`](https://github.com/opengovsg/FormSG/pull/4615)
- fix: do not require eservice id for sgid form [`#4671`](https://github.com/opengovsg/FormSG/pull/4671)
- fix(v2): bunch of fixes in admin builder styling [`#4605`](https://github.com/opengovsg/FormSG/pull/4605)
- fix: local mongo replicaset host mismatch [`#4603`](https://github.com/opengovsg/FormSG/pull/4603)
- chore: upgrade chromium [`#4608`](https://github.com/opengovsg/FormSG/pull/4608)
- feat: load SwitchEnvModal conditionally [`#4606`](https://github.com/opengovsg/FormSG/pull/4606)
- fix(v2): redesign edit attachment drawer bar [`#4565`](https://github.com/opengovsg/FormSG/pull/4565)
- fix(v2): remove accordion from end page to make response ID more discoverable [`#4596`](https://github.com/opengovsg/FormSG/pull/4596)
- feat(v2): add loading screens for logic tab and results page [`#4579`](https://github.com/opengovsg/FormSG/pull/4579)
- feat: add info banner to admin form builder when webhooks are enabled [`#4551`](https://github.com/opengovsg/FormSG/pull/4551)
- fix(v2): re-enable backend tests [`#4590`](https://github.com/opengovsg/FormSG/pull/4590)
- feat: use new TagInput component for email respondents input [`#4510`](https://github.com/opengovsg/FormSG/pull/4510)
- feat(form-v2): add switch-to-react url for admins [`#4577`](https://github.com/opengovsg/FormSG/pull/4577)
- fix(form-v2): add loading state for form builder, misc improvements [`#4525`](https://github.com/opengovsg/FormSG/pull/4525)
- feat(v2): update create storage mode form modal to new design [`#4493`](https://github.com/opengovsg/FormSG/pull/4493)
- feat: add tag input component  [`#4509`](https://github.com/opengovsg/FormSG/pull/4509)
- fix(form-v2): refactor to avoid repopulating design store when cache is invalidated [`#4554`](https://github.com/opengovsg/FormSG/pull/4554)
- fix: remove flaky unit test [`#4578`](https://github.com/opengovsg/FormSG/pull/4578)
- fix(form-v2): add default values to field templates to ensure optional fields can be submitted [`#4546`](https://github.com/opengovsg/FormSG/pull/4546)
- feat(v2): snap to start page when user focuses on design input [`#4564`](https://github.com/opengovsg/FormSG/pull/4564)
- refactor: rename BuilderAndDesignStore to FieldBuilderStore to better reflect use [`#4563`](https://github.com/opengovsg/FormSG/pull/4563)
- refactor: reuse public end page component in builder [`#4562`](https://github.com/opengovsg/FormSG/pull/4562)
- feat(form-v2/react-to-angular/2): add feedback modal [`#4352`](https://github.com/opengovsg/FormSG/pull/4352)
- build: merge release 5.67.0 into v2/develop [`#4560`](https://github.com/opengovsg/FormSG/pull/4560)
- feat(form-v2): add collaborator modal to form row actions and refactor to use context [`#4542`](https://github.com/opengovsg/FormSG/pull/4542)
- feat: clear user query cache on logout [`#4556`](https://github.com/opengovsg/FormSG/pull/4556)
- feat(form-v2): redesign general settings page [`#4552`](https://github.com/opengovsg/FormSG/pull/4552)
- feat: rename client /workspace route to /dashboard [`#4549`](https://github.com/opengovsg/FormSG/pull/4549)
- feat(WorkspacePage): remove pagination [`#4537`](https://github.com/opengovsg/FormSG/pull/4537)
- feat(form-v2): add error handling for deleted logic fields [`#4440`](https://github.com/opengovsg/FormSG/pull/4440)
- feat(form-v2): add MyInfo badge to form builder for MyInfo fields [`#4538`](https://github.com/opengovsg/FormSG/pull/4538)
- fix(v2): correctly wrap overflowing text in AdminNavbar and FormStartPage [`#4517`](https://github.com/opengovsg/FormSG/pull/4517)
- feat: implement delete form from dashboard feature [`#4481`](https://github.com/opengovsg/FormSG/pull/4481)
- feat(v2): add stronger validation for esrvcId and Twilio credential inputs [`#4430`](https://github.com/opengovsg/FormSG/pull/4430)
- feat(form-v2/react-to-angular/3): remove infoboxes when rollout percentages hit thresholds [`#4514`](https://github.com/opengovsg/FormSG/pull/4514)
- feat(form-v2): add builder start page hover and editing states [`#4523`](https://github.com/opengovsg/FormSG/pull/4523)
- feat(form-v2): set opacity for fields hidden by logic in builder [`#4482`](https://github.com/opengovsg/FormSG/pull/4482)
- feat(form-v2): hide headers in section sidebar if they are hidden by logic [`#4528`](https://github.com/opengovsg/FormSG/pull/4528)
- fix: make svg strokes thicker [`#4527`](https://github.com/opengovsg/FormSG/pull/4527)
- fix: add isClearable to attachment size dropdown [`#4529`](https://github.com/opengovsg/FormSG/pull/4529)
- feat(form-v2): ensure view-only collaborators can only see results screen [`#4495`](https://github.com/opengovsg/FormSG/pull/4495)
- feat: remove refresh changes banner [`#4526`](https://github.com/opengovsg/FormSG/pull/4526)
- feat: attempt to reduce the flakiness of 403 and 404 page stories [`#4524`](https://github.com/opengovsg/FormSG/pull/4524)
- fix: redirect to NotFoundErrorPage on admin form 410s too [`#4511`](https://github.com/opengovsg/FormSG/pull/4511)
- feat(CreatePageSidebarContext): store current field list tab [`#4515`](https://github.com/opengovsg/FormSG/pull/4515)
- fix: scroll to top of window on submission [`#4512`](https://github.com/opengovsg/FormSG/pull/4512)
- feat: ensure users click confirmation button in SmsCountsModal [`#4513`](https://github.com/opengovsg/FormSG/pull/4513)
- fix(v2): update some buttons' colorSchemes in public form, prevent preview from triggering logout [`#4518`](https://github.com/opengovsg/FormSG/pull/4518)
- feat(form-v2): guide button in builder [`#4519`](https://github.com/opengovsg/FormSG/pull/4519)
- fix: ensure admin builder page has overflow auto style for proper drawer scroll, update form view layout [`#4451`](https://github.com/opengovsg/FormSG/pull/4451)
- feat(sgid): enable sgid for storage mode on frontend [`#4501`](https://github.com/opengovsg/FormSG/pull/4501)
- feat(form-v2): email/storage mode respondent rollout [`#4432`](https://github.com/opengovsg/FormSG/pull/4432)
- feat: replace all links in app with constants [`#4499`](https://github.com/opengovsg/FormSG/pull/4499)
- fix(form-v2): update CSP and image URL computation to use the correct URL [`#4483`](https://github.com/opengovsg/FormSG/pull/4483)
- fix(form-v2): form footer follows form's colour scheme [`#4463`](https://github.com/opengovsg/FormSG/pull/4463)
- fix(form-v2): remove last 2 slides in rollout announcement [`#4484`](https://github.com/opengovsg/FormSG/pull/4484)
- feat(form-v2): percentage-based react rollout for admins [`#4429`](https://github.com/opengovsg/FormSG/pull/4429)
- feat(form-v2): update storage form activation modal UI [`#4485`](https://github.com/opengovsg/FormSG/pull/4485)
- fix: add double negation to fix react displaying 0 [`#4475`](https://github.com/opengovsg/FormSG/pull/4475)
- fix(form-v2): update input validation rules for number and decimals in logical conditions [`#4466`](https://github.com/opengovsg/FormSG/pull/4466)
- feat(v2): add duplicate form feature [`#4464`](https://github.com/opengovsg/FormSG/pull/4464)
- fix(form-v2): remove additional log in step when switching from AngularJS to React [`#4459`](https://github.com/opengovsg/FormSG/pull/4459)
- chore: merge 5.66.0 into form-v2/develop [`#4467`](https://github.com/opengovsg/FormSG/pull/4467)
- fix: mock logo data in design drawer for custom logos, add key to colortheme radio selection [`#4452`](https://github.com/opengovsg/FormSG/pull/4452)
- fix(form-v2): use publicform context to selectively render components in form end page [`#4455`](https://github.com/opengovsg/FormSG/pull/4455)
- feat: always enable save in fields. [`#4462`](https://github.com/opengovsg/FormSG/pull/4462)
- feat: preload inter fonts from app directory in storybook preview-head [`#4458`](https://github.com/opengovsg/FormSG/pull/4458)
- feat(form-v2): instantiate emergency contact modal in AdminNavBar [`#4381`](https://github.com/opengovsg/FormSG/pull/4381)
- fix(form-v2): implement full list numbering for TOU and PP pages [`#4424`](https://github.com/opengovsg/FormSG/pull/4424)
- feat(v2/public): improve a11y of section sidebar and field in public form page [`#4264`](https://github.com/opengovsg/FormSG/pull/4264)
- fix: augment myinfo data only after admin field state is added [`#4447`](https://github.com/opengovsg/FormSG/pull/4447)
- feat: update color scheme for builder background and builder end page view. [`#4426`](https://github.com/opengovsg/FormSG/pull/4426)
- fix(form-v2) : add condition to change to plain background when form empty [`#4399`](https://github.com/opengovsg/FormSG/pull/4399)
- fix(form-v2): submit another form now returns to form page [`#4434`](https://github.com/opengovsg/FormSG/pull/4434)
- fix(form-v2): added handler to return to builder after save [`#4433`](https://github.com/opengovsg/FormSG/pull/4433)
- fix(v2): enable previewing of authenticated forms [`#4411`](https://github.com/opengovsg/FormSG/pull/4411)
- fix: minor copy updates to share and empty responses. [`#4428`](https://github.com/opengovsg/FormSG/pull/4428)
- fix: add check that there is at least 1 option for split text areas [`#4422`](https://github.com/opengovsg/FormSG/pull/4422)
- fix: newline rendering for form field description and end page view [`#4406`](https://github.com/opengovsg/FormSG/pull/4406)
- fix(form-v2): added handler so date field auto closes [`#4413`](https://github.com/opengovsg/FormSG/pull/4413)
- refactor: add useCallback to design store calls to avoid calling on every render. [`#4421`](https://github.com/opengovsg/FormSG/pull/4421)
- feat: add functionality for question fields in builder tool to reflect selected colortheme. [`#4419`](https://github.com/opengovsg/FormSG/pull/4419)
- feat(v2): add "proper" loading screens when switching React bundles [`#4412`](https://github.com/opengovsg/FormSG/pull/4412)
- fix(v2): fix discrepancies in handling individual responses navigation [`#4407`](https://github.com/opengovsg/FormSG/pull/4407)
- feat(form-v2/form-instructions): add form instructions to views [`#4392`](https://github.com/opengovsg/FormSG/pull/4392)
- fix: make table question display format in storage mode responses consistent with AngularJS [`#4410`](https://github.com/opengovsg/FormSG/pull/4410)
- fix: updated validation for others input in radio and checkbox to only validate on blur [`#4402`](https://github.com/opengovsg/FormSG/pull/4402)
- fix: update admin logic OTP to not resend immediately and update copy of verified fields to show correct time of 30 minute validity [`#4405`](https://github.com/opengovsg/FormSG/pull/4405)
- feat(form-v2): replace icon with BiHomeCircle [`#4280`](https://github.com/opengovsg/FormSG/pull/4280)
- fix(form-v2): form preview should open in new tab [`#4400`](https://github.com/opengovsg/FormSG/pull/4400)
- copy(form-v2): multiple edits  [`#4318`](https://github.com/opengovsg/FormSG/pull/4318)
- fix: update copy for empty logic page [`#4396`](https://github.com/opengovsg/FormSG/pull/4396)
- fix: copy update for create-form modal [`#4394`](https://github.com/opengovsg/FormSG/pull/4394)
- fix(form-v2): add correct html titles to feature tour tooltip buttons [`#4388`](https://github.com/opengovsg/FormSG/pull/4388)
- fix: trim secret key before validating it [`#4390`](https://github.com/opengovsg/FormSG/pull/4390)
- fix(form-v2): set document title on dismount [`#4319`](https://github.com/opengovsg/FormSG/pull/4319)
- fix(form-v2) : remove invalid conditional [`#4320`](https://github.com/opengovsg/FormSG/pull/4320)
- fix(form-v2): correct misspelling of marital [`#4367`](https://github.com/opengovsg/FormSG/pull/4367)
- fix(authTypes): disable changing of authtype with MyInfo, remove esrvcId box from SGID option [`#4325`](https://github.com/opengovsg/FormSG/pull/4325)
- feat: use current location as href instead of empty string [`#4331`](https://github.com/opengovsg/FormSG/pull/4331)
- fix: add 'self' to workerSrc to allow storage mode downloads [`#4294`](https://github.com/opengovsg/FormSG/pull/4294)
- feat(form-v2/design-2): logo radio buttons and form color theme selection [`#4271`](https://github.com/opengovsg/FormSG/pull/4271)
- feat(v2): add handling of prefill for authed public forms, show fields correctly when logged in [`#4275`](https://github.com/opengovsg/FormSG/pull/4275)
- fix(form-v2): make height of customize endpage bar fit design spec [`#4262`](https://github.com/opengovsg/FormSG/pull/4262)
- feat(form-v2/react-to-angular/1): add switch to angular option [`#4263`](https://github.com/opengovsg/FormSG/pull/4263)
- fix(form-v2): disable sgid auth option in settings for non-beta users [`#4274`](https://github.com/opengovsg/FormSG/pull/4274)
- feat(form-v2): admin navbar feature [`#4129`](https://github.com/opengovsg/FormSG/pull/4129)
- feat(v2): add ability to pre-fill public forms fields [`#4267`](https://github.com/opengovsg/FormSG/pull/4267)
- feat(form-v2): add tooltips for auth settings page [`#4266`](https://github.com/opengovsg/FormSG/pull/4266)
- feat(form-v2/design-1): add design drawer, enable users to edit estimated time and form instructions [`#4155`](https://github.com/opengovsg/FormSG/pull/4155)
- fix(form-v2/form-fields): disable field creation when field is disabled [`#4233`](https://github.com/opengovsg/FormSG/pull/4233)
- fix(form-v2): update AdminService test [`#4253`](https://github.com/opengovsg/FormSG/pull/4253)
- feat(v2/storage): add download completion/cancelation modal screen [`#4142`](https://github.com/opengovsg/FormSG/pull/4142)
- feat(form-v2): add option for admins to switch from AngularJS to React [`#4230`](https://github.com/opengovsg/FormSG/pull/4230)
- build: merge release 5.65.0 to v2 develop [`#4250`](https://github.com/opengovsg/FormSG/pull/4250)
- fix(AvatarMenu): show correct chevron icon when state is open [`#4242`](https://github.com/opengovsg/FormSG/pull/4242)
- fix: typo in theme bottom prop [`#4241`](https://github.com/opengovsg/FormSG/pull/4241)
- feat(v2/avatar): update theme for Avatar and AvatarMenu to fit design [`#4235`](https://github.com/opengovsg/FormSG/pull/4235)
- chore: ts-essentials should stay a dep (not dev-dep) [`#4212`](https://github.com/opengovsg/FormSG/pull/4212)
- feat(form-v2): add section sidebar for mobile [`#4095`](https://github.com/opengovsg/FormSG/pull/4095)
- fix: correct ts-essentials dependency specifications [`#4199`](https://github.com/opengovsg/FormSG/pull/4199)
- chore: remove unused settings end page builder [`#4158`](https://github.com/opengovsg/FormSG/pull/4158)
- feat: link React FE to new feedback API [`#4152`](https://github.com/opengovsg/FormSG/pull/4152)
- feat(form-v2): show emergency contact popup in workspace page [`#4125`](https://github.com/opengovsg/FormSG/pull/4125)
- refactor(form-v2): update searchbar to match design system specification [`#4120`](https://github.com/opengovsg/FormSG/pull/4120)
- build: merge release v5.64.0 into form-v2/develop [`#4143`](https://github.com/opengovsg/FormSG/pull/4143)
- Instrumentation with DD in react branch [`#3887`](https://github.com/opengovsg/FormSG/pull/3887)
- feat(form-v2): add billing page for admins to see their SPCP billing history [`#4063`](https://github.com/opengovsg/FormSG/pull/4063)
- feat(v2/storage-5): allow download of responses with date range [`#3999`](https://github.com/opengovsg/FormSG/pull/3999)
- feat(v2/end-page-builder-2) edit end page from builder [`#4047`](https://github.com/opengovsg/FormSG/pull/4047)
- feat(v2/storage-4): add storage mode response download modals [`#3965`](https://github.com/opengovsg/FormSG/pull/3965)
- feat(storage-responses/3): allow searching of individual using full submission id [`#4043`](https://github.com/opengovsg/FormSG/pull/4043)
- feat(storage-responses/2): render individual storage mode form response [`#4001`](https://github.com/opengovsg/FormSG/pull/4001)
- feat(storage-responses/1): render storage mode responses metadata in table [`#4000`](https://github.com/opengovsg/FormSG/pull/4000)
- fix: remove invalid HomeRouter usage [`#4109`](https://github.com/opengovsg/FormSG/pull/4109)
- build: merge release 5.63.2 into v2/develop [`#4105`](https://github.com/opengovsg/FormSG/pull/4105)
- feat: add swipe gestures for rollout announcement mobile view [`#4061`](https://github.com/opengovsg/FormSG/pull/4061)
- fix(v2): fix overflow in workspace row [`#4069`](https://github.com/opengovsg/FormSG/pull/4069)
- feat(form-v2): preview form as admin user [`#4045`](https://github.com/opengovsg/FormSG/pull/4045)
- perf(v2): virtualize Select and MultiSelect components to reduce sluggish loads and filters [`#4064`](https://github.com/opengovsg/FormSG/pull/4064)
- feat(form-v2): add myInfo types and constants [`#3919`](https://github.com/opengovsg/FormSG/pull/3919)
- fix: add aria-label to select combobox chevron icon [`#4065`](https://github.com/opengovsg/FormSG/pull/4065)
- chore: correct typo in PublicHeader jsdocs [`#4057`](https://github.com/opengovsg/FormSG/pull/4057)
- feat(v2/end-page-builder-1) end page builder from settings [`#3983`](https://github.com/opengovsg/FormSG/pull/3983)
- fix(form-v2): perform input validation for field validation options in text, number, table and checkbox fields [`#4030`](https://github.com/opengovsg/FormSG/pull/4030)
- fix: automatically return to field selection after creating/saving field [`#4042`](https://github.com/opengovsg/FormSG/pull/4042)
- fix: diallow dragging fields before creation [`#4032`](https://github.com/opengovsg/FormSG/pull/4032)
- feat: add progress indicator styles [`#4019`](https://github.com/opengovsg/FormSG/pull/4019)
- fix(v2): prevent everchanging snapshots from triggering chromatic regressions [`#4004`](https://github.com/opengovsg/FormSG/pull/4004)
- feat: add question numbers to show in form builder tool [`#4020`](https://github.com/opengovsg/FormSG/pull/4020)
- chore:  merge release v5.62.0 into form-v2/develop [`#4010`](https://github.com/opengovsg/FormSG/pull/4010)
- feat(v2/storage): add tests for CsvGenerator classes [`#3975`](https://github.com/opengovsg/FormSG/pull/3975)
- feat: add pagination component and logic [`#3992`](https://github.com/opengovsg/FormSG/pull/3992)
- feat(v2): login page redesign again, add AppGrid template [`#3978`](https://github.com/opengovsg/FormSG/pull/3978)
- feat(v2): rollout announcement [`#3916`](https://github.com/opengovsg/FormSG/pull/3916)
- feat(v2/SingleSelect): prevent clearing of selected item when isClearable is true, prevent clearing of EditRating select fields [`#3942`](https://github.com/opengovsg/FormSG/pull/3942)
- feat(v2): add table field creation and preview in admin form builder [`#3922`](https://github.com/opengovsg/FormSG/pull/3922)
- feat(v2/storage-3): allow form admins to download storage mode responses [`#3953`](https://github.com/opengovsg/FormSG/pull/3953)
- feat(v2/storage-2): implement decryption web worker and related hook [`#3950`](https://github.com/opengovsg/FormSG/pull/3950)
- feat(v2/storage-1): add storage mode decryption utils [`#3949`](https://github.com/opengovsg/FormSG/pull/3949)
- feat(v2): add logic to show feature tour only once to admins [`#3936`](https://github.com/opengovsg/FormSG/pull/3936)
- build: merge release 5.61.0 into v2/develop [`#3962`](https://github.com/opengovsg/FormSG/pull/3962)
- feat(v2): add 404 screens for the application, update login page design [`#3871`](https://github.com/opengovsg/FormSG/pull/3871)
- feat(v2): landing page [`#3857`](https://github.com/opengovsg/FormSG/pull/3857)
- build: merge release 5.60.0 back to v2/develop [`#3946`](https://github.com/opengovsg/FormSG/pull/3946)
- feat(v2): add initial screens for responses and feedback tab [`#3918`](https://github.com/opengovsg/FormSG/pull/3918)
- fix: downgrade @babel/preset-env package to 7.17.10 [`#3935`](https://github.com/opengovsg/FormSG/pull/3935)
- feat: add feature tour views without pagination component [`#3921`](https://github.com/opengovsg/FormSG/pull/3921)
- feat(v2): update footer component to new design [`#3881`](https://github.com/opengovsg/FormSG/pull/3881)
- build: merge 5.59.0 into v2/develop [`#3929`](https://github.com/opengovsg/FormSG/pull/3929)
- chore: update Storybook to v6.5 [`#3909`](https://github.com/opengovsg/FormSG/pull/3909)
- perf(v2): improve responsiveness of public form when filling inputs (again) [`#3911`](https://github.com/opengovsg/FormSG/pull/3911)
- feat: trim email when logging in [`#3915`](https://github.com/opengovsg/FormSG/pull/3915)
- chore: run npx browserslist@latest --update-db [`#3913`](https://github.com/opengovsg/FormSG/pull/3913)
- feat: add a priority UI selector cookie for react rollout QA [`#3894`](https://github.com/opengovsg/FormSG/pull/3894)
- feat(v2): allow creation of date fields in admin form builder [`#3844`](https://github.com/opengovsg/FormSG/pull/3844)
- feat(v2): add clearer error messages when updating collaborators [`#3864`](https://github.com/opengovsg/FormSG/pull/3864)
- fix(v2): fix some uncaught a11y issues in public form, login page [`#3875`](https://github.com/opengovsg/FormSG/pull/3875)
- feat(v2): add GovtMasthead to PublicElement component, update PP and TOU routes [`#3861`](https://github.com/opengovsg/FormSG/pull/3861)
- feat(v2): allow creation of attachment fields in admin form builder [`#3837`](https://github.com/opengovsg/FormSG/pull/3837)
- feat(v2): i18n - add storage of user preferred language and test string interpolations [`#3872`](https://github.com/opengovsg/FormSG/pull/3872)
- feat: add error middlewares for /api namespace [`#3874`](https://github.com/opengovsg/FormSG/pull/3874)
- feat: handle old style urls in react (redirects) [`#3873`](https://github.com/opengovsg/FormSG/pull/3873)
- fix(EditLogicBlock): unregister inputs when logic inputs change [`#3847`](https://github.com/opengovsg/FormSG/pull/3847)
- feat(v2): add public header template [`#3679`](https://github.com/opengovsg/FormSG/pull/3679)
- fix: restore copyfiles [`#3858`](https://github.com/opengovsg/FormSG/pull/3858)
- build: merge release 5.58.0 into v2 develop [`#3849`](https://github.com/opengovsg/FormSG/pull/3849)
- feat(v2): allow creation of image fields in admin form builder [`#3825`](https://github.com/opengovsg/FormSG/pull/3825)
- feat(v2): add share form feature [`#3828`](https://github.com/opengovsg/FormSG/pull/3828)
- feat(v2): allow creation of rating fields in admin form builder, fix nested updates [`#3834`](https://github.com/opengovsg/FormSG/pull/3834)
- feat(v2): prevent submission and show message on public form when logic is triggered [`#3813`](https://github.com/opengovsg/FormSG/pull/3813)
- feat(v2): allow creation of dropdown fields in admin form builder  [`#3817`](https://github.com/opengovsg/FormSG/pull/3817)
- feat(v2): add react-i18next and associated boilerplate for interface … [`#3823`](https://github.com/opengovsg/FormSG/pull/3823)
- feat(v2): allow creation of long and short answer fields in admin form builder  [`#3806`](https://github.com/opengovsg/FormSG/pull/3806)
- feat(v2/collab): allow removal of self from form collaborators [`#3802`](https://github.com/opengovsg/FormSG/pull/3802)
- feat(v2/collab): render viewer-only collaborator modal [`#3793`](https://github.com/opengovsg/FormSG/pull/3793)
- feat(v2): allow creation of homeno fields in admin form builder [`#3804`](https://github.com/opengovsg/FormSG/pull/3804)
- feat(v2): allow creation of decimal fields in admin form builder [`#3805`](https://github.com/opengovsg/FormSG/pull/3805)
- fix(v2): Recaptcha double submission loading loop, single checkbox error bugfixes [`#3803`](https://github.com/opengovsg/FormSG/pull/3803)
- feat(v2): update admin form builder mobile views [`#3789`](https://github.com/opengovsg/FormSG/pull/3789)
- feat(v2): add admin form feedback tab [`#3684`](https://github.com/opengovsg/FormSG/pull/3684)
- feat(v2/collab): Add transfer ownership feature [`#3788`](https://github.com/opengovsg/FormSG/pull/3788)
- feat(v2): add edit admin form logic functionality [`#3764`](https://github.com/opengovsg/FormSG/pull/3764)
- feat(v2): add admin form collaborator modal [`#3771`](https://github.com/opengovsg/FormSG/pull/3771)
- feat(v2/PublicForm): add handling of form color theme, update design [`#3774`](https://github.com/opengovsg/FormSG/pull/3774)
- fix: Update TROUBLESHOOTING.md with MongoDB not primary error [`#3791`](https://github.com/opengovsg/FormSG/pull/3791)
- fix: react/angular routing and lighter docker image [`#3779`](https://github.com/opengovsg/FormSG/pull/3779)
- feat: conditional react routing [`#3750`](https://github.com/opengovsg/FormSG/pull/3750)
- feat(v2): show submission confirmation page, fix recaptcha handling [`#3773`](https://github.com/opengovsg/FormSG/pull/3773)
- feat: implement number field editing [`#3699`](https://github.com/opengovsg/FormSG/pull/3699)
- feat: centre toasts used in app [`#3757`](https://github.com/opengovsg/FormSG/pull/3757)
- feat: implement email field editing [`#3697`](https://github.com/opengovsg/FormSG/pull/3697)
- feat(ci/chromatic): fix node to v14 for turbosnap to work correctly [`#3763`](https://github.com/opengovsg/FormSG/pull/3763)
- feat: implement paragraph field editing [`#3696`](https://github.com/opengovsg/FormSG/pull/3696)
- feat: implement mobile field editing [`#3698`](https://github.com/opengovsg/FormSG/pull/3698)
- feat(v2): admin builder style fixes [`#3753`](https://github.com/opengovsg/FormSG/pull/3753)
- fix(logic): use correct import path for LogicableFields [`#3756`](https://github.com/opengovsg/FormSG/pull/3756)
- chore(docker-compose): use bitnami mongo image [`#3752`](https://github.com/opengovsg/FormSG/pull/3752)
- fix(shared/logic): move and import LogicCondition type into /shared [`#3755`](https://github.com/opengovsg/FormSG/pull/3755)
- fix(AdminFormSettingsPage): update msw handler import [`#3751`](https://github.com/opengovsg/FormSG/pull/3751)
- feat: render govt masthead component [`#3644`](https://github.com/opengovsg/FormSG/pull/3644)
- feat(v2): add Settings Webhooks tab [`#3716`](https://github.com/opengovsg/FormSG/pull/3716)
- feat(v2): builder design review; stories for Empty, AllFields builders [`#3695`](https://github.com/opengovsg/FormSG/pull/3695)
- feat(v2/epic): implement (partial) public form submission feature  [`#3738`](https://github.com/opengovsg/FormSG/pull/3738)
- feat(v2/submit): design and squash fixes [`#3739`](https://github.com/opengovsg/FormSG/pull/3739)
- feat: create country field story [`#3705`](https://github.com/opengovsg/FormSG/pull/3705)
- refactor(v2/submit-1): pass input types to react-hook-form generics for better validation [`#3736`](https://github.com/opengovsg/FormSG/pull/3736)
- feat(v2): add FormEndPage component [`#3680`](https://github.com/opengovsg/FormSG/pull/3680)
- feat(v2/TableField): render Table field dropdown column variant [`#3577`](https://github.com/opengovsg/FormSG/pull/3577)
- feat(v2/logic): add admin form logic creation feature [`#3556`](https://github.com/opengovsg/FormSG/pull/3556)
- fix(v2/EditCheckbox): validate numbers and set types correctly [`#3702`](https://github.com/opengovsg/FormSG/pull/3702)
- feat(v2): enable Google Analytics (with partytown and react-helmet) [`#3650`](https://github.com/opengovsg/FormSG/pull/3650)
- feat: implement field deletion confirmation modal [`#3694`](https://github.com/opengovsg/FormSG/pull/3694)
- feat: create form builder mobile view [`#3693`](https://github.com/opengovsg/FormSG/pull/3693)
- feat: add question numbers in form builder [`#3692`](https://github.com/opengovsg/FormSG/pull/3692)
- feat: append new field to form on click [`#3691`](https://github.com/opengovsg/FormSG/pull/3691)
- feat(v2): add (partial) Privacy Policy Page [`#3667`](https://github.com/opengovsg/FormSG/pull/3667)
- feat(v2): add (partial) Terms of Use Page [`#3666`](https://github.com/opengovsg/FormSG/pull/3666)
- feat(v2): add and render form footer in PublicFormPage [`#3609`](https://github.com/opengovsg/FormSG/pull/3609)
- feat(v2): implement admin form delete logic feature [`#3612`](https://github.com/opengovsg/FormSG/pull/3612)
- feat(v2): update ChakraUI and Storybook packages, fix all lint warnings [`#3637`](https://github.com/opengovsg/FormSG/pull/3637)
- build: merge release 5.56.0 into v2 develop and fix merge conflicts [`#3665`](https://github.com/opengovsg/FormSG/pull/3665)
- fix(v2/shared): update type shape for TableFieldDto [`#3593`](https://github.com/opengovsg/FormSG/pull/3593)
- fix(CreatePage): use column flex in mobile view so content renders [`#3610`](https://github.com/opengovsg/FormSG/pull/3610)
- fix(deps): update browserlist [`#3658`](https://github.com/opengovsg/FormSG/pull/3658)
- chore(package.json): add --poll to tsnd so backend changes are watched [`#3632`](https://github.com/opengovsg/FormSG/pull/3632)
- feat(v2): update styling of admin logic content page [`#3611`](https://github.com/opengovsg/FormSG/pull/3611)
- feat(builder): add radio field preview when editing field in form builder [`#3560`](https://github.com/opengovsg/FormSG/pull/3560)
- feat(v2): add initial layout for AdminFormResults pages [`#3517`](https://github.com/opengovsg/FormSG/pull/3517)
- feat(v2): add editors for Yes/No, NRIC, UEN [`#3585`](https://github.com/opengovsg/FormSG/pull/3585)
- feat(v2): add field deletion, duplication, set inactive functionality [`#3584`](https://github.com/opengovsg/FormSG/pull/3584)
- feat(v2): edit checkbox field in form builder [`#3581`](https://github.com/opengovsg/FormSG/pull/3581)
- build: merge release-al2 into form-v2/develop and fix merge conflicts [`#3592`](https://github.com/opengovsg/FormSG/pull/3592)
- perf(v2): massively optimize public form filling responsiveness [`#3576`](https://github.com/opengovsg/FormSG/pull/3576)
- feat(v2/date): correct transform ISO strings in DTOs to Date objects in certain APIs [`#3571`](https://github.com/opengovsg/FormSG/pull/3571)
- fix: ensure clicking field opens to field editor [`#3583`](https://github.com/opengovsg/FormSG/pull/3583)
- feat(v2): render EmptyWorkspace page when admin has no forms [`#3515`](https://github.com/opengovsg/FormSG/pull/3515)
- feat(v2): warn public form filler when form has changed on server-side [`#3569`](https://github.com/opengovsg/FormSG/pull/3569)
- ref(v2): refactor state management in Create Tab [`#3547`](https://github.com/opengovsg/FormSG/pull/3547)
- fix(v2/Dropdown): allow controlled selectedItems, render icon in MultiSelectItem [`#3561`](https://github.com/opengovsg/FormSG/pull/3561)
- build: merge develop into form-v2/develop to sync the two branches [`#3471`](https://github.com/opengovsg/FormSG/pull/3471)
- feat(v2/logic): render empty and populated logic page, add mobile variant of builder sidebar [`#3390`](https://github.com/opengovsg/FormSG/pull/3390)
- feat(v2): add verifiable form fields feature [`#3457`](https://github.com/opengovsg/FormSG/pull/3457)
- feat(v2): update create form modal design [`#3514`](https://github.com/opengovsg/FormSG/pull/3514)
- feat(v2): add twilio settings page [`#3225`](https://github.com/opengovsg/FormSG/pull/3225)
- Add a newline about giving docker more RAM on Mac OS [`#3532`](https://github.com/opengovsg/FormSG/pull/3532)
- feat(v2): create droppable empty form placeholder [`#3502`](https://github.com/opengovsg/FormSG/pull/3502)
- feat(v2): add MultiSelect (Combobox variant) component [`#3424`](https://github.com/opengovsg/FormSG/pull/3424)
- feat: disable field creation on useAdminForm error [`#3513`](https://github.com/opengovsg/FormSG/pull/3513)
- feat(v2): add (and render) public form date field [`#3393`](https://github.com/opengovsg/FormSG/pull/3393)
- chore: Update README file for Mac OS Monterey and Apple Silicon Macs [`#3485`](https://github.com/opengovsg/FormSG/pull/3485)
- refactor: use FIELDS_TO_CREATE_META for edit title [`#3500`](https://github.com/opengovsg/FormSG/pull/3500)
- refactor: rename admin page variables in line with UI [`#3481`](https://github.com/opengovsg/FormSG/pull/3481)
- feat(design-system): add avatar component and stories [`#2761`](https://github.com/opengovsg/FormSG/pull/2761)
- feat(v2): add DropdownField component, update SingleSelect component [`#3440`](https://github.com/opengovsg/FormSG/pull/3440)
- feat(v2): add Dropdown/SingleSelect (Combobox variant) component [`#3421`](https://github.com/opengovsg/FormSG/pull/3421)
- fix(chromatic): remove storybookBaseDir, update autoAccept [`#3427`](https://github.com/opengovsg/FormSG/pull/3427)
- fix(CalendarHeader): use non-esm variant of date-fns function [`#3359`](https://github.com/opengovsg/FormSG/pull/3359)
- fix(contrastUtils): remove errant console.log statement [`#3422`](https://github.com/opengovsg/FormSG/pull/3422)
- feat(v2/design-system): add custom Tags theme and components [`#3386`](https://github.com/opengovsg/FormSG/pull/3386)
- chore(eslint): update unused vars rule to warn instead of error [`#3379`](https://github.com/opengovsg/FormSG/pull/3379)
- refactor(v2): re-arrange form builder module directories [`#3367`](https://github.com/opengovsg/FormSG/pull/3367)
- feat(v2): [Date2] add a11y improvements to DatePicker components [`#3200`](https://github.com/opengovsg/FormSG/pull/3200)
- feat(v2): Implement GovtMasthead component [`#3092`](https://github.com/opengovsg/FormSG/pull/3092)
- feat(v2): add renderers for all form fields (except verified fields variant, Date and Dropdown) [`#3262`](https://github.com/opengovsg/FormSG/pull/3262)
- feat(builder/4): add form field creation feature in form builder, extend create field API with positional arg [`#3135`](https://github.com/opengovsg/FormSG/pull/3135)
- feat(builder/3): allow form fields reordering in form builder [`#3134`](https://github.com/opengovsg/FormSG/pull/3134)
- feat(builder/2): add checkbox field preview when editing field in form builder [`#3131`](https://github.com/opengovsg/FormSG/pull/3131)
- feat(builder/1): add initial field preview (only SectionField) when editing field in form builder  [`#3130`](https://github.com/opengovsg/FormSG/pull/3130)
- feat(v2): impl initial create form modal feature, update Tile component [`#3048`](https://github.com/opengovsg/FormSG/pull/3048)
- feat(v2): [Date1] add DateRangePicker/Input component [`#3199`](https://github.com/opengovsg/FormSG/pull/3199)
- feat(v2): [Date0] add single date DatePicker component [`#3185`](https://github.com/opengovsg/FormSG/pull/3185)
- feat(builder/0): add initial form builder layout [`#3126`](https://github.com/opengovsg/FormSG/pull/3126)
- feat(design-system): update Button to be closer to design [`#3213`](https://github.com/opengovsg/FormSG/pull/3213)
- feat(v2): add initial public form authentication feature [`#3210`](https://github.com/opengovsg/FormSG/pull/3210)
- feat(v2): update form mode display in settings to conform to design [`#3209`](https://github.com/opengovsg/FormSG/pull/3209)
- feat(v2): Set up web workers on React [`#3125`](https://github.com/opengovsg/FormSG/pull/3125)
- feat(v2): update Tile and Badge styling to better fit design  [`#3179`](https://github.com/opengovsg/FormSG/pull/3179)
- feat(v2): add WorkspacePage (only layout, no business logic yet) [`#3045`](https://github.com/opengovsg/FormSG/pull/3045)
- feat(v2): update Menu styling to better fit design [`#3178`](https://github.com/opengovsg/FormSG/pull/3178)
- chore(v2): update npm packages to their latest versions (except storybook) [`#3168`](https://github.com/opengovsg/FormSG/pull/3168)
- chore(react): update chakra-ui, tests package version and strengthen types [`#3166`](https://github.com/opengovsg/FormSG/pull/3166)
- style(v2): update line heights of various text styles [`#2967`](https://github.com/opengovsg/FormSG/pull/2967)
- fix(v2): remove invalid regex route path for public forms [`#3046`](https://github.com/opengovsg/FormSG/pull/3046)
- feat(v2): add form authentication settings (sub)page [`#3036`](https://github.com/opengovsg/FormSG/pull/3036)
- feat(v2): Implement CheckBoxField component [`#3013`](https://github.com/opengovsg/FormSG/pull/3013)
- feat: correct set routes for AdminFormPage stories [`#3038`](https://github.com/opengovsg/FormSG/pull/3038)
- feat(v2): Implement RadioField component [`#3012`](https://github.com/opengovsg/FormSG/pull/3012)
- feat(v2): Implement EmailField (non-verified) component [`#3019`](https://github.com/opengovsg/FormSG/pull/3019)
- feat(v2): Implement TableField component [`#2945`](https://github.com/opengovsg/FormSG/pull/2945)
- feat(v2): add image field component, enable esm handling in jest [`#2990`](https://github.com/opengovsg/FormSG/pull/2990)
- feat(v2): use react-router v6 [`#3037`](https://github.com/opengovsg/FormSG/pull/3037)
- feat(v2): add ability to update form title in settings [`#3027`](https://github.com/opengovsg/FormSG/pull/3027)
- feat(v2): Implement AttachmentField component, update behaviour of Attachment [`#2998`](https://github.com/opengovsg/FormSG/pull/2998)
- feat(v2): add update user emergency contact number feature [`#2915`](https://github.com/opengovsg/FormSG/pull/2915)
- feat(v2): Implement ParagraphField component, extend markdown components [`#3000`](https://github.com/opengovsg/FormSG/pull/3000)
- feat(FormSettings/5): add responsive views [`#2972`](https://github.com/opengovsg/FormSG/pull/2972)
- feat(v2): Implement HomeNoField component [`#2999`](https://github.com/opengovsg/FormSG/pull/2999)
- feat(FormSettings/4): add storage mode form activation modal [`#2939`](https://github.com/opengovsg/FormSG/pull/2939)
- feat(PublicFormPage/3): add FormSections rendering and scroll handling [`#2888`](https://github.com/opengovsg/FormSG/pull/2888)
- feat(PublicFormPage/2): add FormStartPage component [`#2885`](https://github.com/opengovsg/FormSG/pull/2885)
- feat(FormSettings/3): add email-form specific email setting input  [`#2891`](https://github.com/opengovsg/FormSG/pull/2891)
- feat(FormSettings/2): add remaining general settings toggles [`#2890`](https://github.com/opengovsg/FormSG/pull/2890)
- feat(FormSettings/1): create initial FormSettingsPage [`#2889`](https://github.com/opengovsg/FormSG/pull/2889)
- feat(FormSettings/0): add admin form route and layout scaffolding [`#2762`](https://github.com/opengovsg/FormSG/pull/2762)
- chore(v2): migrate from react-app-rewired to craco, update packages [`#3006`](https://github.com/opengovsg/FormSG/pull/3006)
- feat(PublicFormPage/1): set up initial route to load public form data [`#2864`](https://github.com/opengovsg/FormSG/pull/2864)
- feat(react): add rating field schema component [`#2807`](https://github.com/opengovsg/FormSG/pull/2807)
- style(Tabs): update Tabs component style [`#2941`](https://github.com/opengovsg/FormSG/pull/2941)
- feat(design-system): add dropdown menu component and stories [`#2522`](https://github.com/opengovsg/FormSG/pull/2522)
- fix(IntlPhoneNumberInput): disable country selector when read only [`#2924`](https://github.com/opengovsg/FormSG/pull/2924)
- feat: build angularjs app and host in /old [`#2928`](https://github.com/opengovsg/FormSG/pull/2928)
- refactor(v2): move ResendOtpButton to template and add timer prop, add link button stories [`#2923`](https://github.com/opengovsg/FormSG/pull/2923)
- fix(Button): prevent buttons from being stuck at certain width [`#2917`](https://github.com/opengovsg/FormSG/pull/2917)
- feat(design-system): add vertical line variant to Tabs [`#2806`](https://github.com/opengovsg/FormSG/pull/2806)
- feat(design-system): add Storybook welcome screens [`#2863`](https://github.com/opengovsg/FormSG/pull/2863)
- chore: add postinstall step for including shared folder in frontend [`#2892`](https://github.com/opengovsg/FormSG/pull/2892)
- feat(react): allow markdown usage, other useToast functions in toasts [`#2764`](https://github.com/opengovsg/FormSG/pull/2764)
- feat(form-v2): add `/client/env` route for sending client env vars as JSON [`#2878`](https://github.com/opengovsg/FormSG/pull/2878)
- feat(react): allow markdown in FormLabel description, allow `as` prop in custom Link component [`#2794`](https://github.com/opengovsg/FormSG/pull/2794)
- fix: correct shape of location state in PublicRoute [`#2793`](https://github.com/opengovsg/FormSG/pull/2793)
- fix(v2): correctly copy html files to /dist build folder [`#2784`](https://github.com/opengovsg/FormSG/pull/2784)
- feat(react): add loading state to toggle [`#2765`](https://github.com/opengovsg/FormSG/pull/2765)
- chore: only run Travis on staging-alt branch [`#2808`](https://github.com/opengovsg/FormSG/pull/2808)
- feat(design-system): add single country phone number input render variant [`#2704`](https://github.com/opengovsg/FormSG/pull/2704)
- feat(react): sign in feature [`#2683`](https://github.com/opengovsg/FormSG/pull/2683)
- feat(design-system): use FormHelperText for label description so SRs are aware [`#2712`](https://github.com/opengovsg/FormSG/pull/2712)
- feat(design-system): add CloseButton, Modal theme [`#2725`](https://github.com/opengovsg/FormSG/pull/2725)
- feat(form-v2): implement AttachmentField component [`#2649`](https://github.com/opengovsg/FormSG/pull/2649)
- feat(v2): add NumberField component for use when rendering forms [`#2684`](https://github.com/opengovsg/FormSG/pull/2684)
- feat(react): add NricField component [`#2715`](https://github.com/opengovsg/FormSG/pull/2715)
- feat(react): add UenField component [`#2714`](https://github.com/opengovsg/FormSG/pull/2714)
- feat(design-system): add Checkbox and Radio components [`#2669`](https://github.com/opengovsg/FormSG/pull/2669)
- build(react): set up Docker image for prod and dev [`#2675`](https://github.com/opengovsg/FormSG/pull/2675)
- feat(design-system): add Tooltip component, styles and stories [`#2444`](https://github.com/opengovsg/FormSG/pull/2444)
- feat(v2): add ShortTextField component for use when rendering forms [`#2665`](https://github.com/opengovsg/FormSG/pull/2665)
- chore: enable chromatic to build on pushes to form-v2/develop branch [`#2705`](https://github.com/opengovsg/FormSG/pull/2705)
- feat(design-system): Add Searchbar component, stories (and relevant hook) [`#2478`](https://github.com/opengovsg/FormSG/pull/2478)
- feat(react): add Form's YesNoField component, update testing pipeline [`#2631`](https://github.com/opengovsg/FormSG/pull/2631)
- feat(design-system): add tabs style and stories [`#2304`](https://github.com/opengovsg/FormSG/pull/2304)
- feat(react): add Public and Private Route components [`#2641`](https://github.com/opengovsg/FormSG/pull/2641)
- feat(design-system): add Toggle component and stories [`#2648`](https://github.com/opengovsg/FormSG/pull/2648)
- feat(design-system): add Footer component [`#2576`](https://github.com/opengovsg/FormSG/pull/2576)
- feat(form-v2): tiles component [`#2380`](https://github.com/opengovsg/FormSG/pull/2380)
- feat(form-v2): badge component [`#2384`](https://github.com/opengovsg/FormSG/pull/2384)
- chore(v2): update Github actions for form-v2 branches [`#2666`](https://github.com/opengovsg/FormSG/pull/2666)
- fix(FormLabel): remove extra height when optional indicator is shown [`#2632`](https://github.com/opengovsg/FormSG/pull/2632)
- feat(design-system): add Pagination component and stories [`#2454`](https://github.com/opengovsg/FormSG/pull/2454)
- feat(design-system): allow colorScheme prop to be passed into Link components [`#2574`](https://github.com/opengovsg/FormSG/pull/2574)
- chore: merge develop to form-v2/develop [`#2533`](https://github.com/opengovsg/FormSG/pull/2533)
- chore: enable Chromatic Turbosnap [`#2557`](https://github.com/opengovsg/FormSG/pull/2557)
- feat(design-system): add inline message component and stories, fix banner component icon [`#2453`](https://github.com/opengovsg/FormSG/pull/2453)
- feat(form-v2): toast component [`#2255`](https://github.com/opengovsg/FormSG/pull/2255)
- chore: add root-level scripts for frontend [`#2502`](https://github.com/opengovsg/FormSG/pull/2502)
- feat(design-system): add NumberInput component and stories [`#2267`](https://github.com/opengovsg/FormSG/pull/2267)
- feat(design-system): add Rating field component [`#2233`](https://github.com/opengovsg/FormSG/pull/2233)
- feat(design-system): add PhoneNumberInput (intl) component and stories [`#2279`](https://github.com/opengovsg/FormSG/pull/2279)
- fix(form-v2): dependabot config [`#2323`](https://github.com/opengovsg/FormSG/pull/2323)
- feat(design-system): add Banner component and stories [`#2256`](https://github.com/opengovsg/FormSG/pull/2256)
- feat(design-system): add Input, Textarea component and stories [`#2246`](https://github.com/opengovsg/FormSG/pull/2246)
- chore(form-v2): add dependabot, run npm audit, move some packages to devDependencies [`#2313`](https://github.com/opengovsg/FormSG/pull/2313)
- feat(design-system): add Link component, stories; enable standard fonts across app [`#2242`](https://github.com/opengovsg/FormSG/pull/2242)
- feat(design-system): add FormLabel component and stories [`#2240`](https://github.com/opengovsg/FormSG/pull/2240)
- feat(design-system): add Field/YesNo component and stories, update react-hook-form, add more breakpoints [`#2210`](https://github.com/opengovsg/FormSG/pull/2210)
- feat(design-system): add FormFieldMessage, FormErrorMessage component and stories [`#2188`](https://github.com/opengovsg/FormSG/pull/2188)
- feat(design-system): update theme colours to include 100-700 range [`#2232`](https://github.com/opengovsg/FormSG/pull/2232)
- chore: remove .travis.yml [`#2247`](https://github.com/opengovsg/FormSG/pull/2247)
- feat(design-system): complete Button, add IconButtons and update stories [`#2148`](https://github.com/opengovsg/FormSG/pull/2148)
- feat(design-system): theme Storybook, add Colour foundation (and story) [`#2134`](https://github.com/opengovsg/FormSG/pull/2134)
- feat(design-system): add Inter font, Typography & Shadow primitives (and story) [`#2121`](https://github.com/opengovsg/FormSG/pull/2121)
- feat(react): add FormSG icons, title and description [`#2042`](https://github.com/opengovsg/FormSG/pull/2042)
- chore: add a11y checks to test pipeline [`#1937`](https://github.com/opengovsg/FormSG/pull/1937)
- feat(react): add base react app directory in root of the application [`#1819`](https://github.com/opengovsg/FormSG/pull/1819)
- chore: bump version to 6.0.0 [`67f9f36`](https://github.com/opengovsg/FormSG/commit/67f9f361ce3768e528e04376e022ac2b555e5c52)
- build: Merge remote-tracking branch 'origin/form-v2/develop' into form-v2/merge-5.73.0 [`aae31eb`](https://github.com/opengovsg/FormSG/commit/aae31ebfd5d8c82050e05e4062a44c86ec3351a4)
- refactor(v2/submit-4): add storage mode form submission (#3600) [`09a7f40`](https://github.com/opengovsg/FormSG/commit/09a7f40f114070df9cb033373d95849123363295)

#### [v5.74.0](https://github.com/opengovsg/FormSG/compare/v5.73.0...v5.74.0)

> 3 October 2022

- feat: migrate corppass to OIDC (second attempt) [`#4985`](https://github.com/opengovsg/FormSG/pull/4985)
- fix(deps): bump dotenv from 16.0.2 to 16.0.3 [`#4993`](https://github.com/opengovsg/FormSG/pull/4993)
- fix(deps): bump jose from 4.9.3 to 4.10.0 [`#4983`](https://github.com/opengovsg/FormSG/pull/4983)
- fix(deps): bump aws-sdk from 2.1225.0 to 2.1227.0 [`#4992`](https://github.com/opengovsg/FormSG/pull/4992)
- fix(deps): bump nodemailer from 6.7.8 to 6.8.0 [`#4981`](https://github.com/opengovsg/FormSG/pull/4981)
- chore(deps-dev): bump @babel/core from 7.19.1 to 7.19.3 [`#4982`](https://github.com/opengovsg/FormSG/pull/4982)
- fix: package.json & package-lock.json to reduce vulnerabilities [`#4991`](https://github.com/opengovsg/FormSG/pull/4991)
- fix: upgrade chromium to 102.0.5005.182-r0 [`#4987`](https://github.com/opengovsg/FormSG/pull/4987)
- fix(deps): bump @aws-sdk/client-cloudwatch-logs from 3.179.0 to 3.180.0 [`#4979`](https://github.com/opengovsg/FormSG/pull/4979)
- chore(deps-dev): bump @types/lodash from 4.14.185 to 4.14.186 [`#4978`](https://github.com/opengovsg/FormSG/pull/4978)
- chore(deps-dev): bump @babel/preset-env from 7.19.1 to 7.19.3 [`#4974`](https://github.com/opengovsg/FormSG/pull/4974)
- fix(deps): bump aws-sdk from 2.1224.0 to 2.1225.0 [`#4972`](https://github.com/opengovsg/FormSG/pull/4972)
- fix(deps): bump openid-client from 5.1.9 to 5.1.10 [`#4969`](https://github.com/opengovsg/FormSG/pull/4969)
- fix(deps): bump @sentry/browser from 7.13.0 to 7.14.0 [`#4968`](https://github.com/opengovsg/FormSG/pull/4968)
- build: merge release 5.73.0 into develop [`#4966`](https://github.com/opengovsg/FormSG/pull/4966)
- build: release v5.73.0 [`#4963`](https://github.com/opengovsg/FormSG/pull/4963)
- chore: bump version to v5.74.0 [`1dcbe8e`](https://github.com/opengovsg/FormSG/commit/1dcbe8ea3ae95101aa45e0a3f1bbc818299c4124)

#### [v5.73.0](https://github.com/opengovsg/FormSG/compare/v5.72.0...v5.73.0)

> 28 September 2022

- chore(deps-dev): bump @types/validator from 13.7.6 to 13.7.7 [`#4956`](https://github.com/opengovsg/FormSG/pull/4956)
- fix(deps): bump aws-sdk from 2.1223.0 to 2.1224.0 [`#4953`](https://github.com/opengovsg/FormSG/pull/4953)
- fix: docker port clash with control center [`#4954`](https://github.com/opengovsg/FormSG/pull/4954)
- fix(deps): bump winston-cloudwatch from 3.1.1 to 4.0.1 [`#4952`](https://github.com/opengovsg/FormSG/pull/4952)
- Revert "fix(deps): bump winston-cloudwatch from 3.1.1 to 4.0.1 (#3616)" [`#4951`](https://github.com/opengovsg/FormSG/pull/4951)
- chore(deps-dev): bump core-js from 3.25.2 to 3.25.3 [`#4944`](https://github.com/opengovsg/FormSG/pull/4944)
- fix(deps): bump winston-cloudwatch from 3.1.1 to 4.0.1 [`#3616`](https://github.com/opengovsg/FormSG/pull/3616)
- fix(deps): bump node-forge and node-jose [`#4930`](https://github.com/opengovsg/FormSG/pull/4930)
- chore(deps-dev): bump @types/bluebird from 3.5.36 to 3.5.37 [`#4929`](https://github.com/opengovsg/FormSG/pull/4929)
- fix(deps): bump twilio from 3.82.0 to 3.82.1 [`#4928`](https://github.com/opengovsg/FormSG/pull/4928)
- fix(deps): bump aws-sdk from 2.1222.0 to 2.1223.0 [`#4927`](https://github.com/opengovsg/FormSG/pull/4927)
- fix(deps): bump helmet from 5.1.1 to 6.0.0 [`#4783`](https://github.com/opengovsg/FormSG/pull/4783)
- fix(deps): bump aws-sdk from 2.1221.0 to 2.1222.0 [`#4924`](https://github.com/opengovsg/FormSG/pull/4924)
- fix(deps): bump aws-sdk from 2.1220.0 to 2.1221.0 [`#4923`](https://github.com/opengovsg/FormSG/pull/4923)
- fix(deps): bump aws-sdk from 2.1219.0 to 2.1220.0 [`#4920`](https://github.com/opengovsg/FormSG/pull/4920)
- lint: fix test lint error [`#4913`](https://github.com/opengovsg/FormSG/pull/4913)
- chore: merge release v5.72.0 back to develop [`#4912`](https://github.com/opengovsg/FormSG/pull/4912)
- feat(release prep script): make script more resilient [`#4907`](https://github.com/opengovsg/FormSG/pull/4907)
- build: release v5.72.0 (merge version) [`#4911`](https://github.com/opengovsg/FormSG/pull/4911)
- fix(deps): bump fp-ts from 2.12.2 to 2.12.3 [`#4906`](https://github.com/opengovsg/FormSG/pull/4906)
- chore: cleanup deprecated feedback API [`#4085`](https://github.com/opengovsg/FormSG/pull/4085)
- build: release v5.72.0 [`#4905`](https://github.com/opengovsg/FormSG/pull/4905)
- chore: bump version to v5.73.0 [`9f759c0`](https://github.com/opengovsg/FormSG/commit/9f759c01adade547f667f583517e88aae76688fa)

#### [v5.72.0](https://github.com/opengovsg/FormSG/compare/v5.71.0...v5.72.0)

> 20 September 2022

- chore: add script to automate release steps [`#4870`](https://github.com/opengovsg/FormSG/pull/4870)
- chore(deps-dev): bump @types/lodash from 4.14.184 to 4.14.185 [`#4904`](https://github.com/opengovsg/FormSG/pull/4904)
- fix(deps): bump @sentry/browser from 7.12.1 to 7.13.0 [`#4903`](https://github.com/opengovsg/FormSG/pull/4903)
- fix(deps): bump dd-trace from 3.3.0 to 3.3.1 [`#4902`](https://github.com/opengovsg/FormSG/pull/4902)
- chore(deps-dev): bump @types/express from 4.17.13 to 4.17.14 [`#4900`](https://github.com/opengovsg/FormSG/pull/4900)
- fix(deps): bump date-fns from 2.29.2 to 2.29.3 [`#4901`](https://github.com/opengovsg/FormSG/pull/4901)
- fix(deps): bump aws-sdk from 2.1213.0 to 2.1219.0 [`#4899`](https://github.com/opengovsg/FormSG/pull/4899)
- chore(deps-dev): bump core-js from 3.25.1 to 3.25.2 [`#4897`](https://github.com/opengovsg/FormSG/pull/4897)
- feat: remove unused, deprecated routes [`#4806`](https://github.com/opengovsg/FormSG/pull/4806)
- chore(deps-dev): bump @types/nodemailer from 6.4.5 to 6.4.6 [`#4891`](https://github.com/opengovsg/FormSG/pull/4891)
- fix(deps): bump jose from 4.9.2 to 4.9.3 [`#4892`](https://github.com/opengovsg/FormSG/pull/4892)
- fix: add stronger model-level validation for image field URLs [`#4886`](https://github.com/opengovsg/FormSG/pull/4886)
- fix(deps): bump twilio from 3.81.0 to 3.82.0 [`#4883`](https://github.com/opengovsg/FormSG/pull/4883)
- fix(deps): bump @babel/runtime from 7.18.9 to 7.19.0 [`#4884`](https://github.com/opengovsg/FormSG/pull/4884)
- fix(deps): bump dotenv from 16.0.1 to 16.0.2 [`#4882`](https://github.com/opengovsg/FormSG/pull/4882)
- fix(deps): bump winston from 3.8.1 to 3.8.2 [`#4881`](https://github.com/opengovsg/FormSG/pull/4881)
- chore(deps-dev): bump @babel/core from 7.18.10 to 7.19.1 [`#4868`](https://github.com/opengovsg/FormSG/pull/4868)
- chore(deps-dev): bump @babel/preset-env from 7.18.10 to 7.19.1 [`#4871`](https://github.com/opengovsg/FormSG/pull/4871)
- build: merge release v5.71.0 into develop  [`#4875`](https://github.com/opengovsg/FormSG/pull/4875)
- build: release v5.71.0 [`#4869`](https://github.com/opengovsg/FormSG/pull/4869)
- chore: bump version to v5.72.0 [`90471df`](https://github.com/opengovsg/FormSG/commit/90471df62d7b7dec501771f2636cdb8f27a2f0d0)

#### [v5.71.0](https://github.com/opengovsg/FormSG/compare/v5.70.0...v5.71.0)

> 15 September 2022

- fix(deps): bump dd-trace from 3.2.0 to 3.3.0 [`#4867`](https://github.com/opengovsg/FormSG/pull/4867)
- chore(deps-dev): bump core-js from 3.25.0 to 3.25.1 [`#4864`](https://github.com/opengovsg/FormSG/pull/4864)
- fix(deps): bump zod from 3.18.0 to 3.19.1 [`#4862`](https://github.com/opengovsg/FormSG/pull/4862)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#4863`](https://github.com/opengovsg/FormSG/pull/4863)
- fix(deps): bump express-rate-limit from 6.5.2 to 6.6.0 [`#4825`](https://github.com/opengovsg/FormSG/pull/4825)
- chore(deps-dev): bump eslint-plugin-jest from 27.0.1 to 27.0.4 [`#4842`](https://github.com/opengovsg/FormSG/pull/4842)
- fix(deps): bump zod from 3.19.0 to 3.19.1 in /shared [`#4845`](https://github.com/opengovsg/FormSG/pull/4845)
- fix(deps): bump date-fns from 2.29.2 to 2.29.3 in /shared [`#4854`](https://github.com/opengovsg/FormSG/pull/4854)
- fix(deps): bump aws-sdk from 2.1210.0 to 2.1213.0 [`#4839`](https://github.com/opengovsg/FormSG/pull/4839)
- fix(deps): bump @sentry/browser from 7.11.1 to 7.12.1 [`#4822`](https://github.com/opengovsg/FormSG/pull/4822)
- fix(deps): bump jose from 4.9.1 to 4.9.2 [`#4823`](https://github.com/opengovsg/FormSG/pull/4823)
- fix(deps): bump aws-sdk from 2.1206.0 to 2.1210.0 [`#4818`](https://github.com/opengovsg/FormSG/pull/4818)
- chore(deps-dev): bump concurrently from 7.3.0 to 7.4.0 [`#4819`](https://github.com/opengovsg/FormSG/pull/4819)
- chore(deps-dev): bump eslint-plugin-simple-import-sort [`#4803`](https://github.com/opengovsg/FormSG/pull/4803)
- fix(deps): bump uuid from 8.3.2 to 9.0.0 [`#4804`](https://github.com/opengovsg/FormSG/pull/4804)
- fix(deps): bump zod from 3.18.0 to 3.19.0 in /shared [`#4811`](https://github.com/opengovsg/FormSG/pull/4811)
- fix(deps): bump dd-trace from 3.0.0 to 3.2.0 [`#4790`](https://github.com/opengovsg/FormSG/pull/4790)
- build: merge release 5.70.0 into develop [`#4796`](https://github.com/opengovsg/FormSG/pull/4796)
- build: release 5.70.0 [`#4792`](https://github.com/opengovsg/FormSG/pull/4792)
- chore: bump version to v5.71.0 [`46d4cde`](https://github.com/opengovsg/FormSG/commit/46d4cdeb6acdd23d05c774f22d658e7f3bf14288)

#### [v5.70.0](https://github.com/opengovsg/FormSG/compare/v5.69.0...v5.70.0)

> 5 September 2022

- fix(deps): bump sns-validator from 0.3.4 to 0.3.5 [`#4693`](https://github.com/opengovsg/FormSG/pull/4693)
- feat: handle caught body-parser errors [`#4787`](https://github.com/opengovsg/FormSG/pull/4787)
- chore(deps-dev): bump eslint-plugin-jest from 26.8.7 to 27.0.1 [`#4762`](https://github.com/opengovsg/FormSG/pull/4762)
- fix(deps): bump aws-sdk from 2.1205.0 to 2.1206.0 [`#4781`](https://github.com/opengovsg/FormSG/pull/4781)
- chore(deps-dev): bump @types/jsonwebtoken from 8.5.8 to 8.5.9 [`#4776`](https://github.com/opengovsg/FormSG/pull/4776)
- fix(deps): bump aws-sdk from 2.1195.0 to 2.1205.0 [`#4774`](https://github.com/opengovsg/FormSG/pull/4774)
- fix(deps): bump jose from 4.9.0 to 4.9.1 [`#4770`](https://github.com/opengovsg/FormSG/pull/4770)
- chore: merge release v5.69.0 back to develop [`#4773`](https://github.com/opengovsg/FormSG/pull/4773)
- build: release v5.69.0 [`#4772`](https://github.com/opengovsg/FormSG/pull/4772)
- chore: bump version to 5.70.0 [`3efa3d6`](https://github.com/opengovsg/FormSG/commit/3efa3d606f70341a28ee4215d70e542f87381231)

#### [v5.69.0](https://github.com/opengovsg/FormSG/compare/v5.68.0...v5.69.0)

> 30 August 2022

- build: merge release-v5.68.0 back to develop [`#4771`](https://github.com/opengovsg/FormSG/pull/4771)
- fix(deps): bump moment-timezone from 0.5.34 to 0.5.37 [`#4761`](https://github.com/opengovsg/FormSG/pull/4761)
- fix(deps): bump express-rate-limit from 6.5.1 to 6.5.2 [`#4703`](https://github.com/opengovsg/FormSG/pull/4703)
- chore(deps-dev): bump core-js from 3.24.1 to 3.25.0 [`#4704`](https://github.com/opengovsg/FormSG/pull/4704)
- fix(deps): bump libphonenumber-js from 1.10.12 to 1.10.13 [`#4701`](https://github.com/opengovsg/FormSG/pull/4701)
- chore(deps-dev): bump @types/validator from 13.7.5 to 13.7.6 [`#4702`](https://github.com/opengovsg/FormSG/pull/4702)
- fix(deps): bump date-fns from 2.29.1 to 2.29.2 [`#4692`](https://github.com/opengovsg/FormSG/pull/4692)
- fix(deps): bump twilio from 3.80.1 to 3.81.0 [`#4694`](https://github.com/opengovsg/FormSG/pull/4694)
- fix(deps): bump type-fest from 2.18.1 to 2.19.0 in /shared [`#4663`](https://github.com/opengovsg/FormSG/pull/4663)
- chore(deps-dev): bump ngrok from 4.3.2 to 4.3.3 [`#4689`](https://github.com/opengovsg/FormSG/pull/4689)
- chore(deps-dev): bump ts-essentials from 9.2.0 to 9.3.0 [`#4688`](https://github.com/opengovsg/FormSG/pull/4688)
- fix(deps): bump mongoose from 5.13.14 to 5.13.15 [`#4687`](https://github.com/opengovsg/FormSG/pull/4687)
- chore(deps-dev): bump @types/lodash from 4.14.182 to 4.14.184 [`#4680`](https://github.com/opengovsg/FormSG/pull/4680)
- fix(deps): bump openid-client from 5.1.8 to 5.1.9 [`#4681`](https://github.com/opengovsg/FormSG/pull/4681)
- chore(deps-dev): bump type-fest from 2.18.0 to 2.19.0 [`#4675`](https://github.com/opengovsg/FormSG/pull/4675)
- fix(deps): bump @sentry/browser from 7.10.0 to 7.11.1 [`#4678`](https://github.com/opengovsg/FormSG/pull/4678)
- fix(deps): bump jose from 4.8.3 to 4.9.0 [`#4676`](https://github.com/opengovsg/FormSG/pull/4676)
- fix(deps): bump dd-trace from 2.12.2 to 3.0.0 [`#4592`](https://github.com/opengovsg/FormSG/pull/4592)
- chore(deps-dev): bump eslint-plugin-jest from 26.8.3 to 26.8.7 [`#4662`](https://github.com/opengovsg/FormSG/pull/4662)
- fix(deps): bump type-fest from 2.18.0 to 2.18.1 in /shared [`#4613`](https://github.com/opengovsg/FormSG/pull/4613)
- fix(deps): bump libphonenumber-js from 1.10.12 to 1.10.13 in /shared [`#4614`](https://github.com/opengovsg/FormSG/pull/4614)
- chore: upgrade chromium [`#4607`](https://github.com/opengovsg/FormSG/pull/4607)
- fix: return correct statuses on submission routes when sgid errors occur [`#4600`](https://github.com/opengovsg/FormSG/pull/4600)
- fix(deps): bump date-fns from 2.29.1 to 2.29.2 in /shared [`#4602`](https://github.com/opengovsg/FormSG/pull/4602)
- chore(deps-dev): bump ngrok from 4.3.1 to 4.3.2 [`#4594`](https://github.com/opengovsg/FormSG/pull/4594)
- feat: log redirects to login for sp cp myinfo sgid [`#4585`](https://github.com/opengovsg/FormSG/pull/4585)
- Revert "feat: migration corppass to oidc (#4248)" [`#4586`](https://github.com/opengovsg/FormSG/pull/4586)
- fix(deps): bump nodemailer from 6.7.7 to 6.7.8 [`#4589`](https://github.com/opengovsg/FormSG/pull/4589)
- fix(deps): bump aws-sdk from 2.1194.0 to 2.1195.0 [`#4588`](https://github.com/opengovsg/FormSG/pull/4588)
- fix(deps): bump @sentry/browser from 7.9.0 to 7.10.0 [`#4584`](https://github.com/opengovsg/FormSG/pull/4584)
- chore(deps-dev): bump eslint-plugin-jest from 26.8.2 to 26.8.3 [`#4583`](https://github.com/opengovsg/FormSG/pull/4583)
- chore: bump version to v5.69.0 [`78b4e46`](https://github.com/opengovsg/FormSG/commit/78b4e46e0e3b9f3d3ae341bcf89fd4da352bd7d0)

#### [v5.68.0](https://github.com/opengovsg/FormSG/compare/v5.67.0...v5.68.0)

> 30 August 2022

- build: Release 5.68.0 [`#4575`](https://github.com/opengovsg/FormSG/pull/4575)
- feat: migration corppass to oidc [`#4248`](https://github.com/opengovsg/FormSG/pull/4248)
- chore(deps-dev): bump jest-localstorage-mock from 2.4.21 to 2.4.22 [`#4572`](https://github.com/opengovsg/FormSG/pull/4572)
- fix(deps): bump libphonenumber-js from 1.10.11 to 1.10.12 [`#4570`](https://github.com/opengovsg/FormSG/pull/4570)
- fix(deps): bump aws-sdk from 2.1192.0 to 2.1194.0 [`#4571`](https://github.com/opengovsg/FormSG/pull/4571)
- fix(deps): bump libphonenumber-js from 1.10.11 to 1.10.12 in /shared [`#4559`](https://github.com/opengovsg/FormSG/pull/4559)
- fix(deps): bump twilio from 3.80.0 to 3.80.1 [`#4558`](https://github.com/opengovsg/FormSG/pull/4558)
- fix(deps): bump aws-sdk from 2.1191.0 to 2.1192.0 [`#4557`](https://github.com/opengovsg/FormSG/pull/4557)
- build: merge 5.67.0 into develop [`#4555`](https://github.com/opengovsg/FormSG/pull/4555)
- build: release 5.67.0 [`#4553`](https://github.com/opengovsg/FormSG/pull/4553)
- chore: bump version to 5.68.0 [`b1b88c1`](https://github.com/opengovsg/FormSG/commit/b1b88c1c68f64c1eaf879f46e844231f22c7cb76)

#### [v5.67.0](https://github.com/opengovsg/FormSG/compare/v5.66.0...v5.67.0)

> 11 August 2022

- chore(deps-dev): bump axios-mock-adapter from 1.21.1 to 1.21.2 [`#4543`](https://github.com/opengovsg/FormSG/pull/4543)
- fix(deps): bump zod from 3.17.10 to 3.18.0 in /shared [`#4544`](https://github.com/opengovsg/FormSG/pull/4544)
- fix(deps): bump aws-sdk from 2.1188.0 to 2.1191.0 [`#4534`](https://github.com/opengovsg/FormSG/pull/4534)
- fix(deps): bump zod from 3.17.10 to 3.18.0 [`#4533`](https://github.com/opengovsg/FormSG/pull/4533)
- fix(deps): bump @sentry/browser from 7.8.1 to 7.9.0 [`#4531`](https://github.com/opengovsg/FormSG/pull/4531)
- chore(deps-dev): bump eslint-plugin-jest from 26.8.0 to 26.8.2 [`#4532`](https://github.com/opengovsg/FormSG/pull/4532)
- fix(deps): bump dd-trace from 2.12.1 to 2.12.2 [`#4530`](https://github.com/opengovsg/FormSG/pull/4530)
- chore(deps-dev): bump @types/nodemailer from 6.4.4 to 6.4.5 [`#4520`](https://github.com/opengovsg/FormSG/pull/4520)
- chore(deps-dev): bump eslint-plugin-jest from 26.7.0 to 26.8.0 [`#4522`](https://github.com/opengovsg/FormSG/pull/4522)
- chore(deps-dev): bump @types/validator from 13.7.4 to 13.7.5 [`#4521`](https://github.com/opengovsg/FormSG/pull/4521)
- feat(datadog): connect logs and traces [`#4505`](https://github.com/opengovsg/FormSG/pull/4505)
- fix: remove confidential responses from email mode features in copy [`#4502`](https://github.com/opengovsg/FormSG/pull/4502)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#4497`](https://github.com/opengovsg/FormSG/pull/4497)
- chore(deps-dev): bump eslint-plugin-jest from 26.6.0 to 26.7.0 [`#4491`](https://github.com/opengovsg/FormSG/pull/4491)
- chore(deps-dev): bump @babel/preset-env from 7.18.9 to 7.18.10 [`#4494`](https://github.com/opengovsg/FormSG/pull/4494)
- fix(deps): bump @sentry/browser from 7.8.0 to 7.8.1 [`#4492`](https://github.com/opengovsg/FormSG/pull/4492)
- chore(deps-dev): downgrade @types/node from 18.6.2 to 14.18.23 [`#4486`](https://github.com/opengovsg/FormSG/pull/4486)
- fix(deps): bump aws-sdk from 2.1187.0 to 2.1188.0 [`#4490`](https://github.com/opengovsg/FormSG/pull/4490)
- chore(deps-dev): bump type-fest from 2.17.0 to 2.18.0 [`#4489`](https://github.com/opengovsg/FormSG/pull/4489)
- fix(deps): bump jszip from 3.10.0 to 3.10.1 in /shared [`#4488`](https://github.com/opengovsg/FormSG/pull/4488)
- fix(deps): bump aws-sdk from 2.1186.0 to 2.1187.0 [`#4487`](https://github.com/opengovsg/FormSG/pull/4487)
- fix(deps): bump jszip from 3.10.0 to 3.10.1 [`#4471`](https://github.com/opengovsg/FormSG/pull/4471)
- fix(deps): bump hot-shots from 9.1.0 to 9.2.0 [`#4470`](https://github.com/opengovsg/FormSG/pull/4470)
- chore(deps-dev): bump @babel/core from 7.18.9 to 7.18.10 [`#4469`](https://github.com/opengovsg/FormSG/pull/4469)
- fix(deps): bump aws-sdk from 2.1184.0 to 2.1186.0 [`#4465`](https://github.com/opengovsg/FormSG/pull/4465)
- fix(deps): bump dd-trace from 2.12.0 to 2.12.1 [`#4457`](https://github.com/opengovsg/FormSG/pull/4457)
- fix(deps): bump neverthrow from 4.4.2 to 5.0.0 [`#4416`](https://github.com/opengovsg/FormSG/pull/4416)
- build: merge release-al2 into develop  [`#4449`](https://github.com/opengovsg/FormSG/pull/4449)
- build: release 5.66.0 [`#4439`](https://github.com/opengovsg/FormSG/pull/4439)
- chore: bump version to 5.67.0 [`0bd59a4`](https://github.com/opengovsg/FormSG/commit/0bd59a4abd1c0dd88cd8605830b8f2a735ceaffd)

#### [v5.66.0](https://github.com/opengovsg/FormSG/compare/v5.65.0...v5.66.0)

> 1 August 2022

- chore(deps-dev): bump core-js from 3.24.0 to 3.24.1 [`#4438`](https://github.com/opengovsg/FormSG/pull/4438)
- fix(deps): bump libphonenumber-js from 1.10.10 to 1.10.11 in /shared [`#4437`](https://github.com/opengovsg/FormSG/pull/4437)
- fix(deps): bump type-fest from 2.17.0 to 2.18.0 in /shared [`#4436`](https://github.com/opengovsg/FormSG/pull/4436)
- fix(deps): bump libphonenumber-js from 1.10.10 to 1.10.11 [`#4435`](https://github.com/opengovsg/FormSG/pull/4435)
- Augment apm spans [`#4425`](https://github.com/opengovsg/FormSG/pull/4425)
- feat(sgid): enable storage mode for sgid [`#4395`](https://github.com/opengovsg/FormSG/pull/4395)
- chore(deps-dev): bump @types/node from 18.6.1 to 18.6.2 [`#4423`](https://github.com/opengovsg/FormSG/pull/4423)
- fix(deps): bump aws-sdk from 2.1183.0 to 2.1184.0 [`#4420`](https://github.com/opengovsg/FormSG/pull/4420)
- fix(deps): bump dd-trace from 2.11.0 to 2.12.0 [`#4418`](https://github.com/opengovsg/FormSG/pull/4418)
- fix(deps): bump aws-sdk from 2.1182.0 to 2.1183.0 [`#4415`](https://github.com/opengovsg/FormSG/pull/4415)
- chore: upgrade puppeteer and chromium [`#4409`](https://github.com/opengovsg/FormSG/pull/4409)
- fix(deps): bump libphonenumber-js from 1.10.9 to 1.10.10 in /shared [`#4401`](https://github.com/opengovsg/FormSG/pull/4401)
- fix(deps): bump @sentry/browser from 7.7.0 to 7.8.0 [`#4397`](https://github.com/opengovsg/FormSG/pull/4397)
- fix(deps): bump libphonenumber-js from 1.10.9 to 1.10.10 [`#4398`](https://github.com/opengovsg/FormSG/pull/4398)
- fix: misc minor bugs with sgid types [`#4393`](https://github.com/opengovsg/FormSG/pull/4393)
- chore: upgrade nodejs docker image to fermium 3.16 [`#4386`](https://github.com/opengovsg/FormSG/pull/4386)
- chore: upgrade myinfo-gov-client [`#4387`](https://github.com/opengovsg/FormSG/pull/4387)
- fix(deps): bump aws-sdk from 2.1179.0 to 2.1182.0 [`#4383`](https://github.com/opengovsg/FormSG/pull/4383)
- fix(deps): bump fp-ts from 2.12.1 to 2.12.2 [`#4384`](https://github.com/opengovsg/FormSG/pull/4384)
- fix(deps): bump express-rate-limit from 6.4.0 to 6.5.1 [`#4350`](https://github.com/opengovsg/FormSG/pull/4350)
- fix(deps): bump twilio from 3.79.0 to 3.80.0 [`#4382`](https://github.com/opengovsg/FormSG/pull/4382)
- chore(deps-dev): bump core-js from 3.23.5 to 3.24.0 [`#4329`](https://github.com/opengovsg/FormSG/pull/4329)
- fix(deps): bump zod from 3.17.9 to 3.17.10 [`#4283`](https://github.com/opengovsg/FormSG/pull/4283)
- chore(deps-dev): bump @types/node from 18.0.6 to 18.6.1 [`#4321`](https://github.com/opengovsg/FormSG/pull/4321)
- fix(deps): bump date-fns from 2.28.0 to 2.29.1 [`#4282`](https://github.com/opengovsg/FormSG/pull/4282)
- fix(deps): bump helmet from 5.1.0 to 5.1.1 [`#4284`](https://github.com/opengovsg/FormSG/pull/4284)
- fix(deps): bump date-fns from 2.28.0 to 2.29.1 in /shared [`#4286`](https://github.com/opengovsg/FormSG/pull/4286)
- fix(deps): bump zod from 3.17.9 to 3.17.10 in /shared [`#4285`](https://github.com/opengovsg/FormSG/pull/4285)
- fix(deps): bump aws-sdk from 2.1178.0 to 2.1179.0 [`#4269`](https://github.com/opengovsg/FormSG/pull/4269)
- chore(deps-dev): bump type-fest from 2.16.0 to 2.17.0 [`#4268`](https://github.com/opengovsg/FormSG/pull/4268)
- fix(deps): bump libphonenumber-js from 1.10.8 to 1.10.9 [`#4270`](https://github.com/opengovsg/FormSG/pull/4270)
- fix(deps): bump terser from 4.8.0 to 4.8.1 [`#4261`](https://github.com/opengovsg/FormSG/pull/4261)
- fix(deps): bump @babel/runtime from 7.18.6 to 7.18.9 [`#4256`](https://github.com/opengovsg/FormSG/pull/4256)
- fix(deps): bump aws-sdk from 2.1176.0 to 2.1178.0 [`#4257`](https://github.com/opengovsg/FormSG/pull/4257)
- fix(deps): bump dd-trace from 2.10.0 to 2.11.0 [`#4258`](https://github.com/opengovsg/FormSG/pull/4258)
- fix(deps): bump type-fest from 2.16.0 to 2.17.0 in /shared [`#4260`](https://github.com/opengovsg/FormSG/pull/4260)
- chore(deps-dev): bump @babel/preset-env from 7.18.6 to 7.18.9 [`#4237`](https://github.com/opengovsg/FormSG/pull/4237)
- chore(deps-dev): bump concurrently from 7.2.2 to 7.3.0 [`#4238`](https://github.com/opengovsg/FormSG/pull/4238)
- chore(deps-dev): bump @babel/core from 7.18.6 to 7.18.9 [`#4239`](https://github.com/opengovsg/FormSG/pull/4239)
- fix(deps): bump libphonenumber-js from 1.10.8 to 1.10.9 in /shared [`#4240`](https://github.com/opengovsg/FormSG/pull/4240)
- build: merge release 5.65.0 into develop [`#4231`](https://github.com/opengovsg/FormSG/pull/4231)
- build: Release 5.65.0 [`#4227`](https://github.com/opengovsg/FormSG/pull/4227)
- chore: bump version to 5.66.0 [`9da003c`](https://github.com/opengovsg/FormSG/commit/9da003c4e2b6919e593a2c90ca4ab8aa53dd278e)

#### [v5.65.0](https://github.com/opengovsg/FormSG/compare/v5.64.0...v5.65.0)

> 19 July 2022

- fix: allow client to send isNewClient param [`#4229`](https://github.com/opengovsg/FormSG/pull/4229)
- chore(deps-dev): bump @types/node from 18.0.5 to 18.0.6 [`#4223`](https://github.com/opengovsg/FormSG/pull/4223)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#4224`](https://github.com/opengovsg/FormSG/pull/4224)
- feat: stop tracking middleware spans with dd-trace [`#4216`](https://github.com/opengovsg/FormSG/pull/4216)
- fix(deps): bump zod from 3.17.5 to 3.17.9 [`#4225`](https://github.com/opengovsg/FormSG/pull/4225)
- fix(deps): bump zod from 3.17.3 to 3.17.9 in /shared [`#4226`](https://github.com/opengovsg/FormSG/pull/4226)
- fix: reject invalid utf8 encoded characters [`#4173`](https://github.com/opengovsg/FormSG/pull/4173)
- chore: remove isNewClient flag [`#4213`](https://github.com/opengovsg/FormSG/pull/4213)
- feat: expose corppass oidc public jwks [`#4205`](https://github.com/opengovsg/FormSG/pull/4205)
- fix(deps): bump aws-sdk from 2.1175.0 to 2.1176.0 [`#4210`](https://github.com/opengovsg/FormSG/pull/4210)
- bug: fix refreshing form title gone bug [`#4206`](https://github.com/opengovsg/FormSG/pull/4206)
- fix(deps): bump zod from 3.17.3 to 3.17.5 [`#4214`](https://github.com/opengovsg/FormSG/pull/4214)
- chore(deps-dev): bump core-js from 3.23.4 to 3.23.5 [`#4215`](https://github.com/opengovsg/FormSG/pull/4215)
- fix(deps): bump @sentry/browser from 7.6.0 to 7.7.0 [`#4209`](https://github.com/opengovsg/FormSG/pull/4209)
- chore(deps-dev): bump @types/node from 18.0.4 to 18.0.5 [`#4208`](https://github.com/opengovsg/FormSG/pull/4208)
- feat: Link to OGP toolset [`#4089`](https://github.com/opengovsg/FormSG/pull/4089)
- fix(deps): bump aws-sdk from 2.1174.0 to 2.1175.0 [`#4203`](https://github.com/opengovsg/FormSG/pull/4203)
- chore(deps-dev): bump eslint-plugin-jest from 26.5.3 to 26.6.0 [`#4202`](https://github.com/opengovsg/FormSG/pull/4202)
- fix(deps): bump twilio from 3.78.0 to 3.79.0 [`#4201`](https://github.com/opengovsg/FormSG/pull/4201)
- chore(deps-dev): bump @types/node from 18.0.1 to 18.0.4 [`#4195`](https://github.com/opengovsg/FormSG/pull/4195)
- chore(deps-dev): bump ts-node from 10.8.2 to 10.9.1 [`#4196`](https://github.com/opengovsg/FormSG/pull/4196)
- fix(deps): bump aws-sdk from 2.1173.0 to 2.1174.0 [`#4197`](https://github.com/opengovsg/FormSG/pull/4197)
- chore(deps-dev): bump @types/node from 18.0.1 to 18.0.3 [`#4171`](https://github.com/opengovsg/FormSG/pull/4171)
- fix(deps): bump neverthrow from 4.3.1 to 4.4.2 [`#4168`](https://github.com/opengovsg/FormSG/pull/4168)
- chore(deps-dev): bump prettier from 2.6.2 to 2.7.1 [`#4172`](https://github.com/opengovsg/FormSG/pull/4172)
- chore(deps-dev): bump type-fest from 2.12.2 to 2.16.0 [`#4169`](https://github.com/opengovsg/FormSG/pull/4169)
- fix(deps): bump opossum and @types/opossum [`#4170`](https://github.com/opengovsg/FormSG/pull/4170)
- fix(deps): bump @sentry/browser from 7.5.1 to 7.6.0 [`#4167`](https://github.com/opengovsg/FormSG/pull/4167)
- fix(deps): bump aws-sdk from 2.1167.0 to 2.1173.0 [`#4166`](https://github.com/opengovsg/FormSG/pull/4166)
- chore(deps-dev): bump csv-parse from 5.2.2 to 5.3.0 [`#4164`](https://github.com/opengovsg/FormSG/pull/4164)
- fix(deps): bump libphonenumber-js from 1.10.6 to 1.10.8 [`#4162`](https://github.com/opengovsg/FormSG/pull/4162)
- chore(deps-dev): bump supertest from 6.2.3 to 6.2.4 [`#4160`](https://github.com/opengovsg/FormSG/pull/4160)
- chore(deps-dev): bump core-js from 3.23.3 to 3.23.4 [`#4161`](https://github.com/opengovsg/FormSG/pull/4161)
- chore(deps-dev): bump eslint-plugin-prettier from 4.0.0 to 4.2.1 [`#4147`](https://github.com/opengovsg/FormSG/pull/4147)
- fix(deps): bump express from 4.17.3 to 4.18.1 [`#4156`](https://github.com/opengovsg/FormSG/pull/4156)
- fix(deps): bump winston from 3.7.2 to 3.8.1 [`#4157`](https://github.com/opengovsg/FormSG/pull/4157)
- docs: linked guide to semantic commit messages, edited for brevity [`#4146`](https://github.com/opengovsg/FormSG/pull/4146)
- chore(deps-dev): bump ts-node from 10.8.1 to 10.8.2 [`#4148`](https://github.com/opengovsg/FormSG/pull/4148)
- fix(deps): bump @babel/runtime from 7.17.9 to 7.18.6 [`#4149`](https://github.com/opengovsg/FormSG/pull/4149)
- fix(deps): bump libphonenumber-js from 1.10.7 to 1.10.8 in /shared [`#4150`](https://github.com/opengovsg/FormSG/pull/4150)
- build: merge release-al2 into develop [`#4140`](https://github.com/opengovsg/FormSG/pull/4140)
- build: release v5.64.0 [`#4139`](https://github.com/opengovsg/FormSG/pull/4139)
- chore: bump version to 5.65.0 [`f2d44ef`](https://github.com/opengovsg/FormSG/commit/f2d44efdd46c8f8a54d4a0b6e831b8e72cfcd69f)

#### [v5.64.0](https://github.com/opengovsg/FormSG/compare/v5.63.2...v5.64.0)

> 18 July 2022

- chore(deps-dev): bump ts-node-dev from 1.1.8 to 2.0.0 [`#4123`](https://github.com/opengovsg/FormSG/pull/4123)
- chore(deps-dev): bump @types/validator from 13.7.3 to 13.7.4 [`#4126`](https://github.com/opengovsg/FormSG/pull/4126)
- chore(deps-dev): bump lint-staged from 13.0.1 to 13.0.3 [`#4127`](https://github.com/opengovsg/FormSG/pull/4127)
- fix: bounce notification [`#4107`](https://github.com/opengovsg/FormSG/pull/4107)
- chore(deps-dev): bump csv-parse from 5.0.4 to 5.2.2 [`#4122`](https://github.com/opengovsg/FormSG/pull/4122)
- chore(deps-dev): bump ts-essentials from 9.1.2 to 9.2.0 [`#4124`](https://github.com/opengovsg/FormSG/pull/4124)
- fix(deps): bump nodemailer from 6.7.5 to 6.7.7 [`#4113`](https://github.com/opengovsg/FormSG/pull/4113)
- fix(deps): bump @sentry/browser from 7.4.1 to 7.5.1 [`#4115`](https://github.com/opengovsg/FormSG/pull/4115)
- fix(deps): bump moment from 2.29.2 to 2.29.4 [`#4116`](https://github.com/opengovsg/FormSG/pull/4116)
- chore(deps-dev): bump maildev from 2.0.4 to 2.0.5 [`#4114`](https://github.com/opengovsg/FormSG/pull/4114)
- chore(deps-dev): bump concurrently from 7.1.0 to 7.2.2 [`#4100`](https://github.com/opengovsg/FormSG/pull/4100)
- chore(deps-dev): bump @types/node from 18.0.0 to 18.0.1 [`#4099`](https://github.com/opengovsg/FormSG/pull/4099)
- fix(deps): bump aws-sdk from 2.1136.0 to 2.1167.0 [`#4101`](https://github.com/opengovsg/FormSG/pull/4101)
- build: merge release 5.63.2 into develop [`#4098`](https://github.com/opengovsg/FormSG/pull/4098)
- fix: Release 5.63.2 hotfix [`#4097`](https://github.com/opengovsg/FormSG/pull/4097)
- build: Release 5.63.1 [`#4082`](https://github.com/opengovsg/FormSG/pull/4082)
- fix: update sgid client to v1.0.3 (again) [`#4090`](https://github.com/opengovsg/FormSG/pull/4090)
- chore(deps-dev): bump @babel/preset-env from 7.17.12 to 7.18.6 [`#4086`](https://github.com/opengovsg/FormSG/pull/4086)
- fix(deps): bump openid-client from 5.1.7 to 5.1.8 [`#4088`](https://github.com/opengovsg/FormSG/pull/4088)
- fix(deps): bump type-fest from 2.15.1 to 2.16.0 in /shared [`#4091`](https://github.com/opengovsg/FormSG/pull/4091)
- feat: add backend validation for form feedback submission [`#3941`](https://github.com/opengovsg/FormSG/pull/3941)
- update: number of bcrypt salt rounds for otp and myinfo hashing [`#4075`](https://github.com/opengovsg/FormSG/pull/4075)
- fix(deps): bump twilio from 3.77.0 to 3.78.0 [`#4078`](https://github.com/opengovsg/FormSG/pull/4078)
- chore(deps-dev): bump @babel/core from 7.18.5 to 7.18.6 [`#4079`](https://github.com/opengovsg/FormSG/pull/4079)
- fix(deps): bump @sentry/browser from 7.2.0 to 7.4.1 [`#4080`](https://github.com/opengovsg/FormSG/pull/4080)
- chore: bump version to 5.64.0 [`4c6e1af`](https://github.com/opengovsg/FormSG/commit/4c6e1affeca97ea8b982a0bb104dcad212fbadd7)

#### [v5.63.2](https://github.com/opengovsg/FormSG/compare/v5.63.1...v5.63.2)

> 5 July 2022

- chore: update tests [`778fc09`](https://github.com/opengovsg/FormSG/commit/778fc097ef79cc13781897c965221b643359ec0d)
- chore: bump version to 5.63.2 [`e55c44f`](https://github.com/opengovsg/FormSG/commit/e55c44fda38688da95df72c42f1bb4388f39ea23)
- fix: use sp oidc service for verification controller [`a2470dc`](https://github.com/opengovsg/FormSG/commit/a2470dc2ce11bdf5155368efdf33503c1b9d9ca5)

#### [v5.63.1](https://github.com/opengovsg/FormSG/compare/v5.63.0...v5.63.1)

> 4 July 2022

- feat: Singpass OIDC migration [`#4011`](https://github.com/opengovsg/FormSG/pull/4011)
- build: merge release 5.63.0 into develop [`#4081`](https://github.com/opengovsg/FormSG/pull/4081)
- build: Release 5.63.0 [`#4072`](https://github.com/opengovsg/FormSG/pull/4072)
- chore: bump version to 5.63.1 [`b24cf77`](https://github.com/opengovsg/FormSG/commit/b24cf77572bed0fb3b2eea551a438ffccd63f23e)

#### [v5.63.0](https://github.com/opengovsg/FormSG/compare/v5.62.0...v5.63.0)

> 3 July 2022

- chore: expose public jwks endpoint [`#4071`](https://github.com/opengovsg/FormSG/pull/4071)
- feat: store prefill in frontend for spcp/myinfo forms, enable prefill for SGID forms [`#3920`](https://github.com/opengovsg/FormSG/pull/3920)
- chore(deps-dev): bump eslint-plugin-jest from 26.2.2 to 26.5.3 [`#4058`](https://github.com/opengovsg/FormSG/pull/4058)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#4060`](https://github.com/opengovsg/FormSG/pull/4060)
- fix(deps): bump hot-shots from 9.0.0 to 9.1.0 [`#4066`](https://github.com/opengovsg/FormSG/pull/4066)
- chore(deps-dev): bump eslint-plugin-prettier in /shared [`#4067`](https://github.com/opengovsg/FormSG/pull/4067)
- fix(deps): bump type-fest from 2.14.0 to 2.15.1 in /shared [`#4068`](https://github.com/opengovsg/FormSG/pull/4068)
- fix(deps): bump nocache from 3.0.3 to 3.0.4 [`#4059`](https://github.com/opengovsg/FormSG/pull/4059)
- feat: enable datadog APM  [`#3908`](https://github.com/opengovsg/FormSG/pull/3908)
- fix(deps): bump @opengovsg/sgid-client from 0.0.12 to 1.0.3 [`#3905`](https://github.com/opengovsg/FormSG/pull/3905)
- chore(deps-dev): bump @babel/core from 7.17.12 to 7.18.5 [`#4052`](https://github.com/opengovsg/FormSG/pull/4052)
- chore(deps-dev): bump core-js from 3.22.5 to 3.23.3 [`#4053`](https://github.com/opengovsg/FormSG/pull/4053)
- chore(deps-dev): bump eslint-plugin-prettier in /shared [`#4054`](https://github.com/opengovsg/FormSG/pull/4054)
- fix(deps): bump helmet from 5.0.2 to 5.1.0 [`#4048`](https://github.com/opengovsg/FormSG/pull/4048)
- chore(deps-dev): bump @types/validator from 13.7.2 to 13.7.3 [`#4049`](https://github.com/opengovsg/FormSG/pull/4049)
- fix(deps): bump type-fest from 2.13.1 to 2.14.0 in /shared [`#4050`](https://github.com/opengovsg/FormSG/pull/4050)
- fix(deps): bump @sentry/browser from 6.19.7 to 7.2.0 [`#4017`](https://github.com/opengovsg/FormSG/pull/4017)
- fix(deps): bump got from 11.8.3 to 11.8.5 [`#4026`](https://github.com/opengovsg/FormSG/pull/4026)
- feat: add end-page uri scheme validation [`#3991`](https://github.com/opengovsg/FormSG/pull/3991)
- fix(deps): bump libphonenumber-js from 1.10.6 to 1.10.7 in /shared [`#4023`](https://github.com/opengovsg/FormSG/pull/4023)
- chore(deps-dev): bump @types/node from 17.0.33 to 18.0.0 [`#4015`](https://github.com/opengovsg/FormSG/pull/4015)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#4013`](https://github.com/opengovsg/FormSG/pull/4013)
- dev: enable eb deploy for staging-alt2 branch [`#4012`](https://github.com/opengovsg/FormSG/pull/4012)
- chore: merge release v5.62.0 back to develop [`#4008`](https://github.com/opengovsg/FormSG/pull/4008)
- build: release v5.62.0 [`#4005`](https://github.com/opengovsg/FormSG/pull/4005)
- build: empty commit [`0dc6c57`](https://github.com/opengovsg/FormSG/commit/0dc6c57d3e241cd60dd68d2e2358b784b315eacc)
- Revert "fix(deps): bump @opengovsg/sgid-client from 0.0.12 to 1.0.3 (#3905)" [`5ca7a62`](https://github.com/opengovsg/FormSG/commit/5ca7a6297e7c863eba40a5ee4e9fb13e496532c5)
- build: empty commit [`edb3bd7`](https://github.com/opengovsg/FormSG/commit/edb3bd7101b1000b2b2399355cb7437ca6c5aacc)

#### [v5.62.0](https://github.com/opengovsg/FormSG/compare/v5.61.0...v5.62.0)

> 17 June 2022

- Revert "feat: wrap csv cell contents in quotes" [`#4007`](https://github.com/opengovsg/FormSG/pull/4007)
- feat: check if field allows intl numbers before sending intl OTP (#3973) [`#3998`](https://github.com/opengovsg/FormSG/pull/3998)
- chore(deps-dev): bump lint-staged from 12.4.2 to 13.0.1 [`#4002`](https://github.com/opengovsg/FormSG/pull/4002)
- chore(deps-dev): bump axios-mock-adapter from 1.20.0 to 1.21.1 [`#3995`](https://github.com/opengovsg/FormSG/pull/3995)
- feat: wrap csv cell contents in quotes [`#3976`](https://github.com/opengovsg/FormSG/pull/3976)
- fix(deps): bump type-fest from 2.13.0 to 2.13.1 in /shared [`#3993`](https://github.com/opengovsg/FormSG/pull/3993)
- chore(deps-dev): bump ts-node from 10.7.0 to 10.8.1 [`#3981`](https://github.com/opengovsg/FormSG/pull/3981)
- feat: add SPCP validation before generating OTP [`#3980`](https://github.com/opengovsg/FormSG/pull/3980)
- build: merge release 5.61.0 into develop [`#3961`](https://github.com/opengovsg/FormSG/pull/3961)
- build: release 5.61.0 [`#3960`](https://github.com/opengovsg/FormSG/pull/3960)
- add quotes to data collation tool json answers [`bcf35db`](https://github.com/opengovsg/FormSG/commit/bcf35dbca6d0d71382816519441e1e54cd08d3d7)
- feat: add quotes to storage mode text responses [`a8f9626`](https://github.com/opengovsg/FormSG/commit/a8f9626115f3c00ebd96f66dcf4c57ab4a6c0531)
- test: add quotes to expected csv answer [`1f5d858`](https://github.com/opengovsg/FormSG/commit/1f5d8585a94928a0ce8cc1bdd744e3b7d4464650)

#### [v5.61.0](https://github.com/opengovsg/FormSG/compare/v5.60.0...v5.61.0)

> 7 June 2022

- feat: log ip address on callback from twilio [`#3937`](https://github.com/opengovsg/FormSG/pull/3937)
- fix(BounceService): use stronger regex to validate sns requests [`#3959`](https://github.com/opengovsg/FormSG/pull/3959)
- feat: add rate limit to generate transactionId endpoint [`#3958`](https://github.com/opengovsg/FormSG/pull/3958)
- feat: enforce max 10 OTP requests for verified field [`#3952`](https://github.com/opengovsg/FormSG/pull/3952)
- build: merge release 5.60.0 back to develop [`#3945`](https://github.com/opengovsg/FormSG/pull/3945)
- build: release 5.60.0 [`#3944`](https://github.com/opengovsg/FormSG/pull/3944)
- chore: bump version to 5.61.0 [`9361558`](https://github.com/opengovsg/FormSG/commit/9361558bf9b4ad6dd04e290b80e9d884fce03ec3)

#### [v5.60.0](https://github.com/opengovsg/FormSG/compare/v5.59.0...v5.60.0)

> 2 June 2022

- feat: rate limit for otp generation [`#3938`](https://github.com/opengovsg/FormSG/pull/3938)
- fix: server to randomize image and logo filenames before generating presigned url [`#3927`](https://github.com/opengovsg/FormSG/pull/3927)
- build: merge release 5.59.0 into develop [`#3928`](https://github.com/opengovsg/FormSG/pull/3928)
- build: Release 5.59.0 [`#3925`](https://github.com/opengovsg/FormSG/pull/3925)
- fix(deps): bump express-session from 1.17.2 to 1.17.3 [`#3923`](https://github.com/opengovsg/FormSG/pull/3923)
- chore: bump version to 5.60.0 [`7a4e3bb`](https://github.com/opengovsg/FormSG/commit/7a4e3bb0622de44148d4ee4c30c25edfe316503a)

#### [v5.59.0](https://github.com/opengovsg/FormSG/compare/v5.58.0...v5.59.0)

> 31 May 2022

- fix: prevent webhook url from pointing to app subdomain [`#3903`](https://github.com/opengovsg/FormSG/pull/3903)
- chore(deps-dev): bump lint-staged from 12.4.1 to 12.4.2 [`#3917`](https://github.com/opengovsg/FormSG/pull/3917)
- fix(deps): bump sqs-consumer from 5.6.0 to 5.7.0 [`#3877`](https://github.com/opengovsg/FormSG/pull/3877)
- fix(deps): bump zod from 3.14.4 to 3.17.3 [`#3914`](https://github.com/opengovsg/FormSG/pull/3914)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#3912`](https://github.com/opengovsg/FormSG/pull/3912)
- fix(deps): bump jszip from 3.9.1 to 3.10.0 [`#3904`](https://github.com/opengovsg/FormSG/pull/3904)
- fix(deps): bump libphonenumber-js from 1.9.53 to 1.10.6 [`#3896`](https://github.com/opengovsg/FormSG/pull/3896)
- chore: delete intranet docs [`#3899`](https://github.com/opengovsg/FormSG/pull/3899)
- chore(deps-dev): bump eslint-plugin-jest from 26.1.5 to 26.2.2 [`#3885`](https://github.com/opengovsg/FormSG/pull/3885)
- fix(deps): bump jszip from 3.9.1 to 3.10.0 in /shared [`#3889`](https://github.com/opengovsg/FormSG/pull/3889)
- fix(deps): bump zod from 3.16.0 to 3.17.3 in /shared [`#3892`](https://github.com/opengovsg/FormSG/pull/3892)
- fix(deps): bump libphonenumber-js from 1.9.53 to 1.10.6 in /shared [`#3897`](https://github.com/opengovsg/FormSG/pull/3897)
- fix(deps): bump type-fest from 2.12.2 to 2.13.0 in /shared [`#3898`](https://github.com/opengovsg/FormSG/pull/3898)
- feat: inject DataDog config variable at build time [`#3886`](https://github.com/opengovsg/FormSG/pull/3886)
- fix(deps): bump ejs and @types/ejs [`#3883`](https://github.com/opengovsg/FormSG/pull/3883)
- chore(deps-dev): bump @babel/preset-env from 7.17.10 to 7.17.12 [`#3879`](https://github.com/opengovsg/FormSG/pull/3879)
- chore(deps-dev): bump maildev from 2.0.2 to 2.0.4 [`#3880`](https://github.com/opengovsg/FormSG/pull/3880)
- chore(deps-dev): bump @babel/core from 7.17.9 to 7.17.12 [`#3878`](https://github.com/opengovsg/FormSG/pull/3878)
- fix(deps): bump aws-sdk from 2.1126.0 to 2.1136.0 [`#3876`](https://github.com/opengovsg/FormSG/pull/3876)
- fix(deps): bump fp-ts from 2.11.10 to 2.12.1 [`#3866`](https://github.com/opengovsg/FormSG/pull/3866)
- chore(deps-dev): bump @types/node from 17.0.32 to 17.0.33 [`#3870`](https://github.com/opengovsg/FormSG/pull/3870)
- chore(deps-dev): bump typescript from 4.6.3 to 4.6.4 [`#3869`](https://github.com/opengovsg/FormSG/pull/3869)
- fix(deps): bump zod from 3.15.1 to 3.16.0 in /shared [`#3868`](https://github.com/opengovsg/FormSG/pull/3868)
- chore(deps-dev): bump core-js from 3.22.4 to 3.22.5 [`#3865`](https://github.com/opengovsg/FormSG/pull/3865)
- fix(deps): bump dotenv from 16.0.0 to 16.0.1 [`#3867`](https://github.com/opengovsg/FormSG/pull/3867)
- chore(deps-dev): bump husky from 7.0.4 to 8.0.1 [`#3863`](https://github.com/opengovsg/FormSG/pull/3863)
- chore(deps-dev): bump @types/node from 17.0.25 to 17.0.32 [`#3862`](https://github.com/opengovsg/FormSG/pull/3862)
- chore(deps-dev): bump lint-staged from 12.4.0 to 12.4.1 [`#3859`](https://github.com/opengovsg/FormSG/pull/3859)
- fix(deps): bump nodemailer from 6.7.4 to 6.7.5 [`#3860`](https://github.com/opengovsg/FormSG/pull/3860)
- chore(deps-dev): bump @types/cookie-parser from 1.4.2 to 1.4.3 [`#3853`](https://github.com/opengovsg/FormSG/pull/3853)
- chore(deps-dev): bump @babel/preset-env from 7.16.11 to 7.17.10 [`#3856`](https://github.com/opengovsg/FormSG/pull/3856)
- fix(deps): bump twilio from 3.76.1 to 3.77.0 [`#3855`](https://github.com/opengovsg/FormSG/pull/3855)
- build: merge release 5.58.0 into develop [`#3845`](https://github.com/opengovsg/FormSG/pull/3845)
- chore(deps-dev): bump @opengovsg/mockpass from 2.9.1 to 2.9.2 [`#3839`](https://github.com/opengovsg/FormSG/pull/3839)
- chore(deps-dev): bump @types/opossum from 6.2.0 to 6.2.1 [`#3840`](https://github.com/opengovsg/FormSG/pull/3840)
- fix(deps): bump convict from 6.2.2 to 6.2.3 [`#3841`](https://github.com/opengovsg/FormSG/pull/3841)
- fix(deps): bump libphonenumber-js from 1.9.52 to 1.9.53 [`#3842`](https://github.com/opengovsg/FormSG/pull/3842)
- build: release 5.58.0 [`#3843`](https://github.com/opengovsg/FormSG/pull/3843)
- chore: bump version to 5.59.0 [`328b1b3`](https://github.com/opengovsg/FormSG/commit/328b1b3fbd01f7f3691e111493f4520bc92fea58)

#### [v5.58.0](https://github.com/opengovsg/FormSG/compare/v5.57.1...v5.58.0)

> 10 May 2022

- fix(deps): bump helmet from 4.6.0 to 5.0.2 [`#3521`](https://github.com/opengovsg/FormSG/pull/3521)
- fix(deps): bump zod from 3.14.4 to 3.15.1 in /shared [`#3835`](https://github.com/opengovsg/FormSG/pull/3835)
- fix(deps): bump libphonenumber-js from 1.9.52 to 1.9.53 in /shared [`#3836`](https://github.com/opengovsg/FormSG/pull/3836)
- feat: track Twilio metrics to DataDog [`#3824`](https://github.com/opengovsg/FormSG/pull/3824)
- chore: merge release v5.57.2 back to develop  [`#3833`](https://github.com/opengovsg/FormSG/pull/3833)
- feat: hotfix: validate SNS notification with AWS lib rather than custom implementation [`#3832`](https://github.com/opengovsg/FormSG/pull/3832)
- chore: merge release v5.57.1 back to develop [`#3831`](https://github.com/opengovsg/FormSG/pull/3831)
- build: hotfix release v5.57.1 [`#3829`](https://github.com/opengovsg/FormSG/pull/3829)
- fix(deps): bump nodemailer from 6.7.3 to 6.7.4 [`#3819`](https://github.com/opengovsg/FormSG/pull/3819)
- chore(deps-dev): bump core-js from 3.22.2 to 3.22.4 [`#3820`](https://github.com/opengovsg/FormSG/pull/3820)
- fix(deps): bump aws-sdk from 2.1124.0 to 2.1126.0 [`#3821`](https://github.com/opengovsg/FormSG/pull/3821)
- fix(deps): bump aws-sdk from 2.1122.0 to 2.1124.0 [`#3815`](https://github.com/opengovsg/FormSG/pull/3815)
- fix(deps): bump @sentry/browser from 6.19.6 to 6.19.7 [`#3814`](https://github.com/opengovsg/FormSG/pull/3814)
- chore(deps-dev): bump eslint-plugin-jest from 26.1.4 to 26.1.5 [`#3811`](https://github.com/opengovsg/FormSG/pull/3811)
- fix(deps): bump axios from 0.26.1 to 0.27.2 [`#3808`](https://github.com/opengovsg/FormSG/pull/3808)
- fix(deps): bump busboy from 1.5.0 to 1.6.0 [`#3772`](https://github.com/opengovsg/FormSG/pull/3772)
- fix(deps): bump @sentry/integrations from 6.19.6 to 6.19.7 [`#3810`](https://github.com/opengovsg/FormSG/pull/3810)
- fix(deps): bump aws-sdk from 2.1118.0 to 2.1122.0 [`#3807`](https://github.com/opengovsg/FormSG/pull/3807)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.16 to 1.4.17 [`#3801`](https://github.com/opengovsg/FormSG/pull/3801)
- chore(deps-dev): bump supertest from 6.2.2 to 6.2.3 [`#3800`](https://github.com/opengovsg/FormSG/pull/3800)
- fix(deps): bump libphonenumber-js from 1.9.51 to 1.9.52 [`#3797`](https://github.com/opengovsg/FormSG/pull/3797)
- fix(deps): bump express-rate-limit from 6.3.0 to 6.4.0 [`#3784`](https://github.com/opengovsg/FormSG/pull/3784)
- fix(deps): bump libphonenumber-js from 1.9.51 to 1.9.52 in /shared [`#3786`](https://github.com/opengovsg/FormSG/pull/3786)
- chore(deps-dev): bump lint-staged from 12.3.8 to 12.4.0 [`#3781`](https://github.com/opengovsg/FormSG/pull/3781)
- chore(deps-dev): bump core-js from 3.22.0 to 3.22.2 [`#3780`](https://github.com/opengovsg/FormSG/pull/3780)
- fix(deps): bump ejs from 3.1.6 to 3.1.7 [`#3777`](https://github.com/opengovsg/FormSG/pull/3777)
- fix(deps): bump aws-sdk from 2.1116.0 to 2.1118.0 [`#3776`](https://github.com/opengovsg/FormSG/pull/3776)
- chore(deps-dev): bump babel-loader from 8.2.4 to 8.2.5 [`#3775`](https://github.com/opengovsg/FormSG/pull/3775)
- chore(deps-dev): bump jest-mock-axios from 4.5.0 to 4.6.1 [`#3768`](https://github.com/opengovsg/FormSG/pull/3768)
- chore(deps-dev): bump core-js from 3.21.1 to 3.22.0 [`#3769`](https://github.com/opengovsg/FormSG/pull/3769)
- chore(deps-dev): bump @types/lodash from 4.14.181 to 4.14.182 [`#3767`](https://github.com/opengovsg/FormSG/pull/3767)
- chore(deps-dev): bump lint-staged from 12.3.7 to 12.3.8 [`#3766`](https://github.com/opengovsg/FormSG/pull/3766)
- chore(deps-dev): bump @types/node from 17.0.24 to 17.0.25 [`#3765`](https://github.com/opengovsg/FormSG/pull/3765)
- chore(deps-dev): bump @types/node from 17.0.23 to 17.0.24 [`#3759`](https://github.com/opengovsg/FormSG/pull/3759)
- fix(deps): bump fp-ts from 2.11.9 to 2.11.10 [`#3762`](https://github.com/opengovsg/FormSG/pull/3762)
- fix(deps): bump aws-sdk from 2.1113.0 to 2.1116.0 [`#3760`](https://github.com/opengovsg/FormSG/pull/3760)
- fix(deps): bump angular-cookies from 1.8.2 to 1.8.3 [`#3748`](https://github.com/opengovsg/FormSG/pull/3748)
- fix(deps): bump aws-sdk from 2.1112.0 to 2.1113.0 [`#3749`](https://github.com/opengovsg/FormSG/pull/3749)
- fix(deps): bump angular-animate from 1.8.2 to 1.8.3 [`#3746`](https://github.com/opengovsg/FormSG/pull/3746)
- fix(deps): bump angular-aria from 1.8.2 to 1.8.3 [`#3747`](https://github.com/opengovsg/FormSG/pull/3747)
- fix(deps): bump angular-sanitize from 1.8.2 to 1.8.3 [`#3744`](https://github.com/opengovsg/FormSG/pull/3744)
- fix(deps): bump aws-sdk from 2.1111.0 to 2.1112.0 [`#3745`](https://github.com/opengovsg/FormSG/pull/3745)
- fix(deps): bump angular from 1.8.2 to 1.8.3 [`#3743`](https://github.com/opengovsg/FormSG/pull/3743)
- fix(deps): bump angular-messages from 1.8.2 to 1.8.3 [`#3741`](https://github.com/opengovsg/FormSG/pull/3741)
- fix(deps): bump angular-resource from 1.8.2 to 1.8.3 [`#3742`](https://github.com/opengovsg/FormSG/pull/3742)
- chore(deps-dev): bump jest-localstorage-mock from 2.4.19 to 2.4.21 [`#3740`](https://github.com/opengovsg/FormSG/pull/3740)
- chore: merge release-al2 back to develop [`#3735`](https://github.com/opengovsg/FormSG/pull/3735)
- chore: bump version to 5.58.0 [`cdc874c`](https://github.com/opengovsg/FormSG/commit/cdc874cde750a29901ee5824b5bcf432301ee294)

#### [v5.57.1](https://github.com/opengovsg/FormSG/compare/v5.57.0...v5.57.1)

> 5 May 2022

- build: release v5.57.0 [`#3734`](https://github.com/opengovsg/FormSG/pull/3734)
- chore: bump version to v5.57.1 [`9f6b879`](https://github.com/opengovsg/FormSG/commit/9f6b8797859dda046323d753fab2c22fc3c618a1)
- fix: make AWS_HOSTNAME more specific to sns [`1c74ddc`](https://github.com/opengovsg/FormSG/commit/1c74ddcdd061f6b04efbe79917a3665797827b9e)

#### [v5.57.0](https://github.com/opengovsg/FormSG/compare/v5.56.0...v5.57.0)

> 12 April 2022

- fix(deps): bump libphonenumber-js from 1.9.50 to 1.9.51 in /shared [`#3733`](https://github.com/opengovsg/FormSG/pull/3733)
- chore(deps-dev): bump htmlhint from 1.1.3 to 1.1.4 [`#3732`](https://github.com/opengovsg/FormSG/pull/3732)
- fix(deps): bump web-streams-polyfill from 3.2.0 to 3.2.1 [`#3729`](https://github.com/opengovsg/FormSG/pull/3729)
- chore(deps-dev): bump @babel/core from 7.17.8 to 7.17.9 [`#3730`](https://github.com/opengovsg/FormSG/pull/3730)
- chore(deps-dev): bump eslint-plugin-jest from 26.1.3 to 26.1.4 [`#3726`](https://github.com/opengovsg/FormSG/pull/3726)
- chore(deps-dev): bump eslint-plugin-import from 2.25.4 to 2.26.0 [`#3728`](https://github.com/opengovsg/FormSG/pull/3728)
- fix(deps): bump libphonenumber-js from 1.9.50 to 1.9.51 [`#3727`](https://github.com/opengovsg/FormSG/pull/3727)
- fix(deps): bump twilio from 3.76.0 to 3.76.1 [`#3725`](https://github.com/opengovsg/FormSG/pull/3725)
- fix(deps): bump aws-sdk from 2.1109.0 to 2.1111.0 [`#3724`](https://github.com/opengovsg/FormSG/pull/3724)
- fix(deps): bump winston from 3.6.0 to 3.7.2 [`#3722`](https://github.com/opengovsg/FormSG/pull/3722)
- fix(deps): bump @sentry/browser from 6.19.3 to 6.19.6 [`#3723`](https://github.com/opengovsg/FormSG/pull/3723)
- fix(deps): bump moment from 2.29.1 to 2.29.2 [`#3721`](https://github.com/opengovsg/FormSG/pull/3721)
- chore(deps-dev): bump maildev from 2.0.1 to 2.0.2 [`#3720`](https://github.com/opengovsg/FormSG/pull/3720)
- fix(deps): bump aws-sdk from 2.1108.0 to 2.1109.0 [`#3719`](https://github.com/opengovsg/FormSG/pull/3719)
- fix(deps): bump @babel/runtime from 7.17.8 to 7.17.9 [`#3718`](https://github.com/opengovsg/FormSG/pull/3718)
- fix(deps): bump @sentry/integrations from 6.19.4 to 6.19.6 [`#3717`](https://github.com/opengovsg/FormSG/pull/3717)
- chore(deps-dev): bump prettier from 2.6.1 to 2.6.2 [`#3707`](https://github.com/opengovsg/FormSG/pull/3707)
- fix: update ports for maildev to 1080 and 1025 [`#3710`](https://github.com/opengovsg/FormSG/pull/3710)
- fix(deps): bump jszip from 3.9.0 to 3.9.1 in /shared [`#3714`](https://github.com/opengovsg/FormSG/pull/3714)
- fix(deps): bump aws-sdk from 2.1106.0 to 2.1108.0 [`#3713`](https://github.com/opengovsg/FormSG/pull/3713)
- fix(deps): bump zod from 3.14.3 to 3.14.4 in /shared [`#3701`](https://github.com/opengovsg/FormSG/pull/3701)
- fix(deps): bump zod from 3.14.3 to 3.14.4 [`#3712`](https://github.com/opengovsg/FormSG/pull/3712)
- fix(deps): bump jszip from 3.8.0 to 3.9.1 [`#3711`](https://github.com/opengovsg/FormSG/pull/3711)
- fix(deps): bump body-parser from 1.19.2 to 1.20.0 [`#3709`](https://github.com/opengovsg/FormSG/pull/3709)
- chore(deps-dev): bump type-fest from 2.12.1 to 2.12.2 [`#3708`](https://github.com/opengovsg/FormSG/pull/3708)
- fix(deps): bump @sentry/integrations from 6.19.3 to 6.19.4 [`#3706`](https://github.com/opengovsg/FormSG/pull/3706)
- feat: allow upload of files with mov and jfif file extensions [`#3704`](https://github.com/opengovsg/FormSG/pull/3704)
- fix(deps): bump jszip from 3.7.1 to 3.9.0 in /shared [`#3703`](https://github.com/opengovsg/FormSG/pull/3703)
- chore(deps-dev): bump concurrently from 7.0.0 to 7.1.0 [`#3690`](https://github.com/opengovsg/FormSG/pull/3690)
- fix(deps): bump jszip from 3.7.1 to 3.8.0 [`#3685`](https://github.com/opengovsg/FormSG/pull/3685)
- fix(deps): bump type-fest from 2.12.1 to 2.12.2 in /shared [`#3688`](https://github.com/opengovsg/FormSG/pull/3688)
- fix(deps): bump aws-sdk from 2.1103.0 to 2.1106.0 [`#3689`](https://github.com/opengovsg/FormSG/pull/3689)
- chore(deps-dev): bump maildev from 1.1.1 to 2.0.1 [`#3681`](https://github.com/opengovsg/FormSG/pull/3681)
- fix(deps): bump @sentry/browser from 6.19.2 to 6.19.3 [`#3683`](https://github.com/opengovsg/FormSG/pull/3683)
- fix(deps): bump @sentry/integrations from 6.19.2 to 6.19.3 [`#3682`](https://github.com/opengovsg/FormSG/pull/3682)
- fix(deps): bump aws-sdk from 2.1101.0 to 2.1103.0 [`#3677`](https://github.com/opengovsg/FormSG/pull/3677)
- chore(deps-dev): bump maildev from 1.1.0 to 1.1.1 [`#3678`](https://github.com/opengovsg/FormSG/pull/3678)
- chore(deps-dev): bump @opengovsg/mockpass from 2.9.0 to 2.9.1 [`#3676`](https://github.com/opengovsg/FormSG/pull/3676)
- chore(deps-dev): bump @types/lodash from 4.14.180 to 4.14.181 [`#3675`](https://github.com/opengovsg/FormSG/pull/3675)
- chore(deps-dev): bump htmlhint from 1.1.2 to 1.1.3 [`#3674`](https://github.com/opengovsg/FormSG/pull/3674)
- chore(deps-dev): bump prettier from 2.6.0 to 2.6.1 [`#3673`](https://github.com/opengovsg/FormSG/pull/3673)
- chore(deps-dev): bump @types/validator from 13.7.1 to 13.7.2 [`#3660`](https://github.com/opengovsg/FormSG/pull/3660)
- chore(deps-dev): bump typescript from 4.6.2 to 4.6.3 [`#3661`](https://github.com/opengovsg/FormSG/pull/3661)
- build: merge release 5.56.0 into develop [`#3663`](https://github.com/opengovsg/FormSG/pull/3663)
- fix(deps/Snyk): security upgrade convict from 6.2.1 to 6.2.2 [`#3662`](https://github.com/opengovsg/FormSG/pull/3662)
- build: Release 5.56.0 [`#3659`](https://github.com/opengovsg/FormSG/pull/3659)
- chore: bump version to v5.57.0 [`7887cbb`](https://github.com/opengovsg/FormSG/commit/7887cbba6e0b6532b0fb84f50445cf4ee1d50db8)

#### [v5.56.0](https://github.com/opengovsg/FormSG/compare/v5.44.0...v5.56.0)

> 28 March 2022

- fix(deps): bump twilio from 3.75.1 to 3.76.0 [`#3648`](https://github.com/opengovsg/FormSG/pull/3648)
- fix(deps): bump aws-sdk from 2.1099.0 to 2.1101.0 [`#3653`](https://github.com/opengovsg/FormSG/pull/3653)
- fix(deps): bump zod from 3.14.2 to 3.14.3 in /shared [`#3654`](https://github.com/opengovsg/FormSG/pull/3654)
- chore(deps-dev): bump @types/node from 17.0.22 to 17.0.23 [`#3652`](https://github.com/opengovsg/FormSG/pull/3652)
- fix(deps): bump zod from 3.14.2 to 3.14.3 [`#3651`](https://github.com/opengovsg/FormSG/pull/3651)
- chore(deps-dev): bump eslint-plugin-jest from 26.1.2 to 26.1.3 [`#3649`](https://github.com/opengovsg/FormSG/pull/3649)
- fix(deps): bump aws-sdk from 2.1097.0 to 2.1099.0 [`#3647`](https://github.com/opengovsg/FormSG/pull/3647)
- fix(deps): bump @sentry/integrations from 6.19.1 to 6.19.2 [`#3640`](https://github.com/opengovsg/FormSG/pull/3640)
- fix(deps): bump nocache from 3.0.1 to 3.0.3 [`#3641`](https://github.com/opengovsg/FormSG/pull/3641)
- fix(deps): bump @sentry/browser from 6.19.1 to 6.19.2 [`#3639`](https://github.com/opengovsg/FormSG/pull/3639)
- chore(deps-dev): bump babel-loader from 8.2.3 to 8.2.4 [`#3638`](https://github.com/opengovsg/FormSG/pull/3638)
- chore(deps-dev): bump @types/busboy from 1.3.0 to 1.5.0 [`#3636`](https://github.com/opengovsg/FormSG/pull/3636)
- fix(deps): bump @sentry/integrations from 6.19.0 to 6.19.1 [`#3635`](https://github.com/opengovsg/FormSG/pull/3635)
- chore(deps-dev): bump @types/node from 17.0.21 to 17.0.22 [`#3634`](https://github.com/opengovsg/FormSG/pull/3634)
- fix(deps): bump aws-sdk from 2.1096.0 to 2.1097.0 [`#3633`](https://github.com/opengovsg/FormSG/pull/3633)
- fix(deps): bump @sentry/browser from 6.18.2 to 6.19.1 [`#3631`](https://github.com/opengovsg/FormSG/pull/3631)
- fix(deps): bump nodemailer from 6.7.2 to 6.7.3 [`#3627`](https://github.com/opengovsg/FormSG/pull/3627)
- fix(deps): bump @sentry/integrations from 6.18.2 to 6.19.0 [`#3628`](https://github.com/opengovsg/FormSG/pull/3628)
- chore(deps-dev): bump @types/supertest from 2.0.11 to 2.0.12 [`#3626`](https://github.com/opengovsg/FormSG/pull/3626)
- fix(deps): bump @babel/runtime from 7.17.7 to 7.17.8 [`#3622`](https://github.com/opengovsg/FormSG/pull/3622)
- chore(deps-dev): bump type-fest from 2.12.0 to 2.12.1 [`#3619`](https://github.com/opengovsg/FormSG/pull/3619)
- fix(deps): bump zod from 3.13.4 to 3.14.2 in /shared [`#3621`](https://github.com/opengovsg/FormSG/pull/3621)
- fix(deps): bump type-fest from 2.12.0 to 2.12.1 in /shared [`#3620`](https://github.com/opengovsg/FormSG/pull/3620)
- fix(deps): bump aws-sdk from 2.1095.0 to 2.1096.0 [`#3618`](https://github.com/opengovsg/FormSG/pull/3618)
- fix(deps): bump zod from 3.13.4 to 3.14.2 [`#3617`](https://github.com/opengovsg/FormSG/pull/3617)
- chore(deps-dev): bump eslint-plugin-jest from 26.1.1 to 26.1.2 [`#3615`](https://github.com/opengovsg/FormSG/pull/3615)
- chore(deps-dev): bump @babel/core from 7.17.7 to 7.17.8 [`#3614`](https://github.com/opengovsg/FormSG/pull/3614)
- fix(deps): bump libphonenumber-js from 1.9.49 to 1.9.50 in /shared [`#3608`](https://github.com/opengovsg/FormSG/pull/3608)
- chore(deps-dev): bump lint-staged from 12.3.6 to 12.3.7 [`#3607`](https://github.com/opengovsg/FormSG/pull/3607)
- fix(deps): bump aws-sdk from 2.1094.0 to 2.1095.0 [`#3606`](https://github.com/opengovsg/FormSG/pull/3606)
- fix(deps): bump libphonenumber-js from 1.9.49 to 1.9.50 [`#3604`](https://github.com/opengovsg/FormSG/pull/3604)
- fix(deps): bump aws-sdk from 2.1093.0 to 2.1094.0 [`#3589`](https://github.com/opengovsg/FormSG/pull/3589)
- chore(deps-dev): bump lint-staged from 12.3.5 to 12.3.6 [`#3588`](https://github.com/opengovsg/FormSG/pull/3588)
- chore(deps-dev): bump prettier from 2.5.1 to 2.6.0 [`#3587`](https://github.com/opengovsg/FormSG/pull/3587)
- build: merge release 5.55.0 into develop [`#3582`](https://github.com/opengovsg/FormSG/pull/3582)
- build: Release v5.55.0 [`#3580`](https://github.com/opengovsg/FormSG/pull/3580)
- chore(deps-dev): bump @types/lodash from 4.14.179 to 4.14.180 [`#3579`](https://github.com/opengovsg/FormSG/pull/3579)
- fix(deps): bump aws-sdk from 2.1092.0 to 2.1093.0 [`#3578`](https://github.com/opengovsg/FormSG/pull/3578)
- chore(deps-dev): bump @babel/core from 7.17.5 to 7.17.7 [`#3572`](https://github.com/opengovsg/FormSG/pull/3572)
- fix(deps): bump fp-ts from 2.11.8 to 2.11.9 [`#3575`](https://github.com/opengovsg/FormSG/pull/3575)
- chore(deps-dev): bump @opengovsg/mockpass from 2.8.1 to 2.9.0 [`#3574`](https://github.com/opengovsg/FormSG/pull/3574)
- fix(deps): bump @babel/runtime from 7.17.2 to 7.17.7 [`#3573`](https://github.com/opengovsg/FormSG/pull/3573)
- fix(deps): bump twilio from 3.75.0 to 3.75.1 [`#3566`](https://github.com/opengovsg/FormSG/pull/3566)
- fix(deps): bump busboy from 1.4.0 to 1.5.0 [`#3568`](https://github.com/opengovsg/FormSG/pull/3568)
- fix(deps): bump aws-sdk from 2.1090.0 to 2.1092.0 [`#3567`](https://github.com/opengovsg/FormSG/pull/3567)
- fix(deps): bump aws-sdk from 2.1089.0 to 2.1090.0 [`#3565`](https://github.com/opengovsg/FormSG/pull/3565)
- fix(deps): bump aws-sdk from 2.1088.0 to 2.1089.0 [`#3563`](https://github.com/opengovsg/FormSG/pull/3563)
- fix(deps): bump axios from 0.26.0 to 0.26.1 [`#3562`](https://github.com/opengovsg/FormSG/pull/3562)
- fix(deps): bump express-rate-limit from 5.5.1 to 6.3.0 [`#3463`](https://github.com/opengovsg/FormSG/pull/3463)
- fix(deps): bump @sentry/integrations from 6.18.1 to 6.18.2 [`#3559`](https://github.com/opengovsg/FormSG/pull/3559)
- fix(deps): bump @sentry/browser from 6.18.1 to 6.18.2 [`#3558`](https://github.com/opengovsg/FormSG/pull/3558)
- fix(deps): bump aws-sdk from 2.1087.0 to 2.1088.0 [`#3557`](https://github.com/opengovsg/FormSG/pull/3557)
- build: merge release 5.44.0 into develop [`#3555`](https://github.com/opengovsg/FormSG/pull/3555)
- build: Release 5.44.0 [`#3554`](https://github.com/opengovsg/FormSG/pull/3554)
- chore: bump version to 5.56.0 [`c2149d1`](https://github.com/opengovsg/FormSG/commit/c2149d13ddac88aad94ca9d08d66b0de5c1e4019)
- chore: bump version to 5.55.0 [`2c737a3`](https://github.com/opengovsg/FormSG/commit/2c737a3fc13e01365a97e8ea925b4d1e4ef8360f)

#### [v5.44.0](https://github.com/opengovsg/FormSG/compare/v5.43.1...v5.44.0)

> 8 March 2022

- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.15 to 1.4.16 [`#3553`](https://github.com/opengovsg/FormSG/pull/3553)
- chore(deps-dev): bump ts-node from 10.6.0 to 10.7.0 [`#3552`](https://github.com/opengovsg/FormSG/pull/3552)
- fix(deps): bump aws-sdk from 2.1085.0 to 2.1087.0 [`#3551`](https://github.com/opengovsg/FormSG/pull/3551)
- chore(deps-dev): bump @opengovsg/mockpass from 2.8.0 to 2.8.1 [`#3550`](https://github.com/opengovsg/FormSG/pull/3550)
- chore(deps-dev): bump lint-staged from 12.3.4 to 12.3.5 [`#3549`](https://github.com/opengovsg/FormSG/pull/3549)
- chore(deps-dev): bump ngrok from 4.3.0 to 4.3.1 [`#3548`](https://github.com/opengovsg/FormSG/pull/3548)
- fix(deps): bump zod from 3.13.3 to 3.13.4 in /shared [`#3546`](https://github.com/opengovsg/FormSG/pull/3546)
- chore(deps-dev): bump eslint-config-prettier in /shared [`#3545`](https://github.com/opengovsg/FormSG/pull/3545)
- fix(deps): bump aws-sdk from 2.1084.0 to 2.1085.0 [`#3544`](https://github.com/opengovsg/FormSG/pull/3544)
- fix(deps): bump zod from 3.13.2 to 3.13.4 [`#3543`](https://github.com/opengovsg/FormSG/pull/3543)
- chore(deps-dev): bump eslint-config-prettier from 8.4.0 to 8.5.0 [`#3542`](https://github.com/opengovsg/FormSG/pull/3542)
- fix: revert how we initiate mongo database in docker-compose local dev [`#3541`](https://github.com/opengovsg/FormSG/pull/3541)
- fix(deps): bump zod from 3.12.1 to 3.13.3 in /shared [`#3540`](https://github.com/opengovsg/FormSG/pull/3540)
- fix(deps): bump zod from 3.12.0 to 3.13.2 [`#3539`](https://github.com/opengovsg/FormSG/pull/3539)
- fix(deps): bump aws-sdk from 2.1083.0 to 2.1084.0 [`#3538`](https://github.com/opengovsg/FormSG/pull/3538)
- feat: export shared types for use in client/backend, update user route error to return new status code, update SettingsDto return [`#3504`](https://github.com/opengovsg/FormSG/pull/3504)
- fix(deps): bump multiparty from 4.2.2 to 4.2.3 [`#3535`](https://github.com/opengovsg/FormSG/pull/3535)
- fix(deps): bump zod from 3.12.0 to 3.12.1 in /shared [`#3537`](https://github.com/opengovsg/FormSG/pull/3537)
- chore(deps-dev): bump ts-node from 10.5.0 to 10.6.0 [`#3536`](https://github.com/opengovsg/FormSG/pull/3536)
- fix(deps): bump aws-sdk from 2.1082.0 to 2.1083.0 [`#3534`](https://github.com/opengovsg/FormSG/pull/3534)
- Revert "feat(BounceController): log SNS topic confirmation notification emails" [`#3533`](https://github.com/opengovsg/FormSG/pull/3533)
- build: merge release-al2 branch back into develop [`#3529`](https://github.com/opengovsg/FormSG/pull/3529)
- fix(deps): bump @sentry/integrations from 6.18.0 to 6.18.1 [`#3531`](https://github.com/opengovsg/FormSG/pull/3531)
- chore(deps-dev): bump typescript from 4.5.5 to 4.6.2 [`#3530`](https://github.com/opengovsg/FormSG/pull/3530)
- fix(deps): bump @sentry/browser from 6.18.0 to 6.18.1 [`#3527`](https://github.com/opengovsg/FormSG/pull/3527)
- chore(deps-dev): bump ngrok from 4.2.2 to 4.3.0 [`#3526`](https://github.com/opengovsg/FormSG/pull/3526)
- feat(BounceController): log SNS topic confirmation notification emails [`#3525`](https://github.com/opengovsg/FormSG/pull/3525)
- fix(deps): bump dotenv from 10.0.0 to 16.0.0 [`#3377`](https://github.com/opengovsg/FormSG/pull/3377)
- feat: add `/client/env` API route for sending client env vars as JSON [`#3505`](https://github.com/opengovsg/FormSG/pull/3505)
- feat: add positional argument to create form field API  [`#3486`](https://github.com/opengovsg/FormSG/pull/3486)
- fix(ci/deploy): truncate deploy description correctly [`#3524`](https://github.com/opengovsg/FormSG/pull/3524)
- fix(deps): bump aws-sdk from 2.1081.0 to 2.1082.0 [`#3523`](https://github.com/opengovsg/FormSG/pull/3523)
- chore(deps-dev): bump @types/lodash from 4.14.178 to 4.14.179 [`#3522`](https://github.com/opengovsg/FormSG/pull/3522)
- fix(deps): bump @sentry/integrations from 6.17.9 to 6.18.0 [`#3511`](https://github.com/opengovsg/FormSG/pull/3511)
- fix: merge release 5.43.1 to develop (with merge conflict fixes) [`#3512`](https://github.com/opengovsg/FormSG/pull/3512)
- fix(deps): bump @sentry/browser from 6.17.9 to 6.18.0 [`#3509`](https://github.com/opengovsg/FormSG/pull/3509)
- fix(deps): bump aws-sdk from 2.1080.0 to 2.1081.0 [`#3510`](https://github.com/opengovsg/FormSG/pull/3510)
- chore(deps-dev): bump @types/uid-generator from 2.0.2 to 2.0.3 [`#3507`](https://github.com/opengovsg/FormSG/pull/3507)
- chore(deps-dev): bump @babel/preset-env from 7.16.7 to 7.16.11 [`#3508`](https://github.com/opengovsg/FormSG/pull/3508)
- build: necessary adjustments to allow building in AWS ELB AL2 platform [`#3501`](https://github.com/opengovsg/FormSG/pull/3501)
- fix(deps): bump twilio from 3.74.0 to 3.75.0 [`#3506`](https://github.com/opengovsg/FormSG/pull/3506)
- fix(deps): bump @sentry/browser from 6.17.7 to 6.17.9 [`#3488`](https://github.com/opengovsg/FormSG/pull/3488)
- chore(deps-dev): bump lint-staged from 12.1.7 to 12.3.4 [`#3499`](https://github.com/opengovsg/FormSG/pull/3499)
- fix(deps): bump aws-sdk from 2.1079.0 to 2.1080.0 [`#3498`](https://github.com/opengovsg/FormSG/pull/3498)
- fix(deps): bump zod from 3.11.6 to 3.12.0 in /shared [`#3497`](https://github.com/opengovsg/FormSG/pull/3497)
- fix(deps): bump zod from 3.11.6 to 3.12.0 [`#3496`](https://github.com/opengovsg/FormSG/pull/3496)
- chore(deps-dev): bump type-fest from 2.9.0 to 2.12.0 [`#3495`](https://github.com/opengovsg/FormSG/pull/3495)
- chore(deps-dev): bump eslint-config-prettier from 8.3.0 to 8.4.0 [`#3493`](https://github.com/opengovsg/FormSG/pull/3493)
- fix(deps): bump aws-sdk from 2.1077.0 to 2.1079.0 [`#3491`](https://github.com/opengovsg/FormSG/pull/3491)
- chore(deps-dev): bump @types/jest from 27.0.3 to 27.4.1 [`#3490`](https://github.com/opengovsg/FormSG/pull/3490)
- chore(deps-dev): bump @types/node from 17.0.18 to 17.0.21 [`#3489`](https://github.com/opengovsg/FormSG/pull/3489)
- chore(deps-dev): bump typescript from 4.5.4 to 4.5.5 [`#3487`](https://github.com/opengovsg/FormSG/pull/3487)
- Update TOU to exclude HIPAA clauses [`#3482`](https://github.com/opengovsg/FormSG/pull/3482)
- chore(deps-dev): bump eslint-plugin-jest from 26.1.0 to 26.1.1 [`#3484`](https://github.com/opengovsg/FormSG/pull/3484)
- fix(deps): bump fp-ts from 2.11.7 to 2.11.8 [`#3483`](https://github.com/opengovsg/FormSG/pull/3483)
- chore(deps-dev): bump auto-changelog from 2.3.0 to 2.4.0 [`#3479`](https://github.com/opengovsg/FormSG/pull/3479)
- fix(deps): bump csv-string from 4.0.1 to 4.1.0 [`#3477`](https://github.com/opengovsg/FormSG/pull/3477)
- chore(deps-dev): bump @opengovsg/mockpass from 2.7.9 to 2.8.0 [`#3476`](https://github.com/opengovsg/FormSG/pull/3476)
- fix(deps): bump @babel/runtime from 7.17.0 to 7.17.2 [`#3475`](https://github.com/opengovsg/FormSG/pull/3475)
- chore(deps-dev): bump @babel/core from 7.17.2 to 7.17.5 [`#3474`](https://github.com/opengovsg/FormSG/pull/3474)
- fix(deps): bump libphonenumber-js from 1.9.44 to 1.9.49 [`#3473`](https://github.com/opengovsg/FormSG/pull/3473)
- fix(deps): bump axios from 0.25.0 to 0.26.0 [`#3468`](https://github.com/opengovsg/FormSG/pull/3468)
- chore(deps-dev): bump eslint-config-prettier in /shared [`#3469`](https://github.com/opengovsg/FormSG/pull/3469)
- fix(deps): bump type-fest from 2.11.2 to 2.12.0 in /shared [`#3470`](https://github.com/opengovsg/FormSG/pull/3470)
- fix(deps): bump body-parser from 1.19.1 to 1.19.2 [`#3466`](https://github.com/opengovsg/FormSG/pull/3466)
- fix(deps): bump twilio from 3.72.0 to 3.74.0 [`#3465`](https://github.com/opengovsg/FormSG/pull/3465)
- fix(deps): bump aws-sdk from 2.1053.0 to 2.1077.0 [`#3464`](https://github.com/opengovsg/FormSG/pull/3464)
- fix(deps): bump express from 4.17.2 to 4.17.3 [`#3456`](https://github.com/opengovsg/FormSG/pull/3456)
- feat: add script to compute stats for multi-language forms [`#3458`](https://github.com/opengovsg/FormSG/pull/3458)
- fix(deps): bump url-parse from 1.5.3 to 1.5.7 [`#3455`](https://github.com/opengovsg/FormSG/pull/3455)
- chore(deps-dev): bump @types/node from 17.0.16 to 17.0.18 [`#3454`](https://github.com/opengovsg/FormSG/pull/3454)
- chore(deps-dev): bump core-js from 3.20.2 to 3.21.1 [`#3452`](https://github.com/opengovsg/FormSG/pull/3452)
- fix(deps): bump opossum from 6.2.1 to 6.3.0 [`#3453`](https://github.com/opengovsg/FormSG/pull/3453)
- fix(deps): bump celebrate from 15.0.0 to 15.0.1 [`#3449`](https://github.com/opengovsg/FormSG/pull/3449)
- fix(deps): bump @sentry/integrations from 6.16.1 to 6.17.9 [`#3450`](https://github.com/opengovsg/FormSG/pull/3450)
- fix(deps): bump busboy from 1.3.0 to 1.4.0 [`#3447`](https://github.com/opengovsg/FormSG/pull/3447)
- chore(deps-dev): bump ts-node from 10.4.0 to 10.5.0 [`#3448`](https://github.com/opengovsg/FormSG/pull/3448)
- feat: add script to archive multiple forms [`#3446`](https://github.com/opengovsg/FormSG/pull/3446)
- chore(deps-dev): bump jest-localstorage-mock from 2.4.18 to 2.4.19 [`#3443`](https://github.com/opengovsg/FormSG/pull/3443)
- build: Release v5.43.1 hotfix [`#3438`](https://github.com/opengovsg/FormSG/pull/3438)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#3444`](https://github.com/opengovsg/FormSG/pull/3444)
- fix(deps): bump winston from 3.3.3 to 3.6.0 [`#3442`](https://github.com/opengovsg/FormSG/pull/3442)
- build: release v5.43.0 [`#3432`](https://github.com/opengovsg/FormSG/pull/3432)
- build: Release 5.42.0 [`#3415`](https://github.com/opengovsg/FormSG/pull/3415)
- build: Release 5.41.1 hotfix [`#3335`](https://github.com/opengovsg/FormSG/pull/3335)
- fix: replace datadog ebextension with linux-2 config [`a05f95f`](https://github.com/opengovsg/FormSG/commit/a05f95f33804deee99ac6ff9c4c86448f00e5806)
- chore: bump version to 5.44.0 [`0f4baf8`](https://github.com/opengovsg/FormSG/commit/0f4baf8a5926982d6789c2261c67e4791b6c9c9b)
- feat: add staging-al2 deployment action [`c98c126`](https://github.com/opengovsg/FormSG/commit/c98c126c86bcde6efc47eadbb7c2d57f4b5ecc14)

#### [v5.43.1](https://github.com/opengovsg/FormSG/compare/v5.43.0...v5.43.1)

> 16 February 2022

- chore: bump version to 5.43.1 [`1ac31da`](https://github.com/opengovsg/FormSG/commit/1ac31da17fe7c6a94af815469d22eaa09640da8a)
- fix: revert helmet from 5.0.2 to 4.6.0 [`7813015`](https://github.com/opengovsg/FormSG/commit/7813015b351001df24b56fcbd2c3098ccd32e332)

#### [v5.43.0](https://github.com/opengovsg/FormSG/compare/v5.42.0...v5.43.0)

> 15 February 2022

- fix(deps): bump vm2 from 3.9.5 to 3.9.7 [`#3431`](https://github.com/opengovsg/FormSG/pull/3431)
- fix(deps): bump @sentry/browser from 6.16.1 to 6.17.7 [`#3429`](https://github.com/opengovsg/FormSG/pull/3429)
- chore(deps-dev): bump @babel/core from 7.17.0 to 7.17.2 [`#3430`](https://github.com/opengovsg/FormSG/pull/3430)
- refactor: use combined route validators and handlers [`#3428`](https://github.com/opengovsg/FormSG/pull/3428)
- chore: bump spcp-auth-client to 1.14.15 [`#3341`](https://github.com/opengovsg/FormSG/pull/3341)
- fix(docs): Add missing characters for consistency [`#3426`](https://github.com/opengovsg/FormSG/pull/3426)
- fix(deps): bump helmet from 5.0.1 to 5.0.2 [`#3319`](https://github.com/opengovsg/FormSG/pull/3319)
- fix(deps): bump libphonenumber-js from 1.9.48 to 1.9.49 in /shared [`#3423`](https://github.com/opengovsg/FormSG/pull/3423)
- chore(deps-dev): bump eslint-plugin-jest from 26.0.0 to 26.1.0 [`#3419`](https://github.com/opengovsg/FormSG/pull/3419)
- build: merge release 5.42.0 into develop [`#3417`](https://github.com/opengovsg/FormSG/pull/3417)
- chore: bump version to v5.43.0 [`55961a3`](https://github.com/opengovsg/FormSG/commit/55961a33d8627449a40b9e12369967bb979f7e26)

#### [v5.42.0](https://github.com/opengovsg/FormSG/compare/v5.40.0...v5.42.0)

> 10 February 2022

- chore(deps-dev): bump @types/node from 17.0.8 to 17.0.16 [`#3414`](https://github.com/opengovsg/FormSG/pull/3414)
- feat: log ses message id [`#3391`](https://github.com/opengovsg/FormSG/pull/3391)
- fix(deps): bump type-fest from 2.11.1 to 2.11.2 in /shared [`#3392`](https://github.com/opengovsg/FormSG/pull/3392)
- fix: DNS resolution error causes 5xx on form deletion [`#3387`](https://github.com/opengovsg/FormSG/pull/3387)
- chore(deps-dev): bump htmlhint from 1.1.0 to 1.1.2 [`#3383`](https://github.com/opengovsg/FormSG/pull/3383)
- feat: pre-fill to support myinfo forms [`#3286`](https://github.com/opengovsg/FormSG/pull/3286)
- fix(deps): bump libphonenumber-js from 1.9.47 to 1.9.48 in /shared [`#3378`](https://github.com/opengovsg/FormSG/pull/3378)
- chore(deps-dev): bump @babel/core from 7.16.7 to 7.17.0 [`#3376`](https://github.com/opengovsg/FormSG/pull/3376)
- fix(deps): bump @babel/runtime from 7.16.7 to 7.17.0 [`#3375`](https://github.com/opengovsg/FormSG/pull/3375)
- chore(deps-dev): bump supertest from 6.1.6 to 6.2.2 [`#3374`](https://github.com/opengovsg/FormSG/pull/3374)
- chore(deps-dev): bump jest-extended from 1.2.0 to 1.2.1 [`#3373`](https://github.com/opengovsg/FormSG/pull/3373)
- fix(deps): bump axios from 0.24.0 to 0.25.0 [`#3353`](https://github.com/opengovsg/FormSG/pull/3353)
- chore(deps-dev): bump eslint-plugin-jest from 25.7.0 to 26.0.0 [`#3328`](https://github.com/opengovsg/FormSG/pull/3328)
- fix(deps): bump libphonenumber-js from 1.9.44 to 1.9.47 in /shared [`#3358`](https://github.com/opengovsg/FormSG/pull/3358)
- fix(deps): bump type-fest from 2.9.0 to 2.11.1 in /shared [`#3357`](https://github.com/opengovsg/FormSG/pull/3357)
- fix(deps): bump simple-get from 3.1.0 to 3.1.1 [`#3372`](https://github.com/opengovsg/FormSG/pull/3372)
- chore: restore e2e tests [`#3371`](https://github.com/opengovsg/FormSG/pull/3371)
- chore: disable mergify [`#3352`](https://github.com/opengovsg/FormSG/pull/3352)
- chore(deps-dev): bump htmlhint from 1.1.0 to 1.1.2 [`#3351`](https://github.com/opengovsg/FormSG/pull/3351)
- fix(deps): bump libphonenumber-js from 1.9.44 to 1.9.46 [`#3342`](https://github.com/opengovsg/FormSG/pull/3342)
- fix(deps): bump type-fest from 2.9.0 to 2.11.0 in /shared [`#3350`](https://github.com/opengovsg/FormSG/pull/3350)
- fix(deps): bump aws-sdk from 2.1053.0 to 2.1065.0 [`#3348`](https://github.com/opengovsg/FormSG/pull/3348)
- fix(deps): bump libphonenumber-js from 1.9.44 to 1.9.46 in /shared [`#3349`](https://github.com/opengovsg/FormSG/pull/3349)
- fix(deps): bump twilio from 3.72.0 to 3.73.1 [`#3347`](https://github.com/opengovsg/FormSG/pull/3347)
- chore(deps-dev): bump type-fest from 2.9.0 to 2.11.0 [`#3346`](https://github.com/opengovsg/FormSG/pull/3346)
- chore(deps-dev): bump lint-staged from 12.1.7 to 12.3.2 [`#3345`](https://github.com/opengovsg/FormSG/pull/3345)
- fix(deps): bump winston from 3.3.3 to 3.5.0 [`#3344`](https://github.com/opengovsg/FormSG/pull/3344)
- fix(deps): bump @sentry/browser from 6.16.1 to 6.17.2 [`#3343`](https://github.com/opengovsg/FormSG/pull/3343)
- fix(deps): bump dotenv from 14.3.0 to 14.3.2 [`#3339`](https://github.com/opengovsg/FormSG/pull/3339)
- build: merge Release 5.41.1 hotfix into develop [`#3340`](https://github.com/opengovsg/FormSG/pull/3340)
- fix(deps): bump @sentry/integrations from 6.17.1 to 6.17.2 [`#3337`](https://github.com/opengovsg/FormSG/pull/3337)
- fix(deps): bump aws-sdk from 2.1062.0 to 2.1063.0 [`#3338`](https://github.com/opengovsg/FormSG/pull/3338)
- fix(deps): bump @sentry/browser from 6.17.1 to 6.17.2 [`#3336`](https://github.com/opengovsg/FormSG/pull/3336)
- fix(deps): bump node-fetch from 2.6.6 to 2.6.7 [`#3321`](https://github.com/opengovsg/FormSG/pull/3321)
- chore: fix secrets check [`#3330`](https://github.com/opengovsg/FormSG/pull/3330)
- Update secrets-check.sh [`#3287`](https://github.com/opengovsg/FormSG/pull/3287)
- fix: correct busboy filename extraction when utf8 filenames are used [`#3303`](https://github.com/opengovsg/FormSG/pull/3303)
- fix(deps): bump dotenv from 14.2.0 to 14.3.0 [`#3333`](https://github.com/opengovsg/FormSG/pull/3333)
- chore(deps-dev): bump @types/node from 17.0.10 to 17.0.12 [`#3332`](https://github.com/opengovsg/FormSG/pull/3332)
- build: release 5.41.0 [`#3331`](https://github.com/opengovsg/FormSG/pull/3331)
- chore: fix secrets check [`#3330`](https://github.com/opengovsg/FormSG/pull/3330)
- fix(deps): bump express-rate-limit from 6.1.0 to 6.2.0 [`#3329`](https://github.com/opengovsg/FormSG/pull/3329)
- fix(deps): bump @sentry/browser from 6.16.1 to 6.17.1 [`#3325`](https://github.com/opengovsg/FormSG/pull/3325)
- fix(deps): bump multiparty from 4.2.2 to 4.2.3 [`#3327`](https://github.com/opengovsg/FormSG/pull/3327)
- fix(deps): bump @sentry/integrations from 6.16.1 to 6.17.1 [`#3326`](https://github.com/opengovsg/FormSG/pull/3326)
- fix: correct busboy filename extraction when utf8 filenames are used [`#3303`](https://github.com/opengovsg/FormSG/pull/3303)
- chore(deps-dev): bump @babel/core from 7.16.10 to 7.16.12 [`#3323`](https://github.com/opengovsg/FormSG/pull/3323)
- chore(deps-dev): bump lint-staged from 12.2.2 to 12.3.1 [`#3322`](https://github.com/opengovsg/FormSG/pull/3322)
- fix(deps): bump node-fetch from 2.6.6 to 2.6.7 [`#3321`](https://github.com/opengovsg/FormSG/pull/3321)
- chore(deps-dev): bump typescript from 4.5.4 to 4.5.5 [`#3320`](https://github.com/opengovsg/FormSG/pull/3320)
- fix(deps): bump aws-sdk from 2.1060.0 to 2.1062.0 [`#3318`](https://github.com/opengovsg/FormSG/pull/3318)
- chore(deps-dev): bump htmlhint from 1.1.0 to 1.1.1 [`#3317`](https://github.com/opengovsg/FormSG/pull/3317)
- fix(deps): bump type-fest from 2.9.0 to 2.10.0 in /shared [`#3316`](https://github.com/opengovsg/FormSG/pull/3316)
- chore(deps-dev): bump @opengovsg/mockpass from 2.7.10 to 2.7.11 [`#3315`](https://github.com/opengovsg/FormSG/pull/3315)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#3313`](https://github.com/opengovsg/FormSG/pull/3313)
- chore(deps-dev): bump lint-staged from 12.2.0 to 12.2.2 [`#3314`](https://github.com/opengovsg/FormSG/pull/3314)
- chore(deps-dev): bump @babel/core from 7.16.7 to 7.16.10 [`#3312`](https://github.com/opengovsg/FormSG/pull/3312)
- fix(deps): bump aws-sdk from 2.1059.0 to 2.1060.0 [`#3311`](https://github.com/opengovsg/FormSG/pull/3311)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.14 to 1.4.15 [`#3310`](https://github.com/opengovsg/FormSG/pull/3310)
- chore(deps-dev): bump type-fest from 2.9.0 to 2.10.0 [`#3309`](https://github.com/opengovsg/FormSG/pull/3309)
- chore(deps-dev): bump @babel/preset-env from 7.16.8 to 7.16.11 [`#3308`](https://github.com/opengovsg/FormSG/pull/3308)
- chore(deps-dev): bump @types/node from 17.0.9 to 17.0.10 [`#3307`](https://github.com/opengovsg/FormSG/pull/3307)
- fix(deps): bump aws-sdk from 2.1058.0 to 2.1059.0 [`#3306`](https://github.com/opengovsg/FormSG/pull/3306)
- chore(deps-dev): bump supertest from 6.2.1 to 6.2.2 [`#3305`](https://github.com/opengovsg/FormSG/pull/3305)
- Update secrets-check.sh [`#3287`](https://github.com/opengovsg/FormSG/pull/3287)
- fix(deps): bump dotenv from 12.0.4 to 14.2.0 [`#3302`](https://github.com/opengovsg/FormSG/pull/3302)
- fix(deps): bump express-request-id from 1.4.1 to 2.0.1 [`#3292`](https://github.com/opengovsg/FormSG/pull/3292)
- chore(deps-dev): bump lint-staged from 12.1.7 to 12.2.0 [`#3301`](https://github.com/opengovsg/FormSG/pull/3301)
- fix(deps): bump axios from 0.24.0 to 0.25.0 [`#3300`](https://github.com/opengovsg/FormSG/pull/3300)
- chore(deps-dev): bump @types/node from 17.0.8 to 17.0.9 [`#3298`](https://github.com/opengovsg/FormSG/pull/3298)
- fix(deps): bump fp-ts from 2.11.7 to 2.11.8 [`#3297`](https://github.com/opengovsg/FormSG/pull/3297)
- chore(deps-dev): bump ngrok from 4.2.2 to 4.3.0 [`#3296`](https://github.com/opengovsg/FormSG/pull/3296)
- fix(deps): bump express-rate-limit from 5.5.1 to 6.1.0, remove @types/express-rate-limit [`#3275`](https://github.com/opengovsg/FormSG/pull/3275)
- fix(deps): bump dotenv from 11.0.0 to 12.0.4 [`#3289`](https://github.com/opengovsg/FormSG/pull/3289)
- chore(deps-dev): bump eslint-plugin-jest from 25.3.4 to 25.7.0 [`#3294`](https://github.com/opengovsg/FormSG/pull/3294)
- chore(deps-dev): bump core-js from 3.20.2 to 3.20.3 [`#3293`](https://github.com/opengovsg/FormSG/pull/3293)
- fix(deps): bump busboy from 1.3.0 to 1.4.0 [`#3291`](https://github.com/opengovsg/FormSG/pull/3291)
- fix(deps): bump aws-sdk from 2.1056.0 to 2.1058.0 [`#3288`](https://github.com/opengovsg/FormSG/pull/3288)
- chore(deps-dev): bump @babel/preset-env from 7.16.7 to 7.16.8 [`#3278`](https://github.com/opengovsg/FormSG/pull/3278)
- fix(deps): bump dotenv from 10.0.0 to 11.0.0 [`#3280`](https://github.com/opengovsg/FormSG/pull/3280)
- fix(deps): bump twilio from 3.72.0 to 3.73.0 [`#3285`](https://github.com/opengovsg/FormSG/pull/3285)
- fix(deps): bump aws-sdk from 2.1055.0 to 2.1056.0 [`#3284`](https://github.com/opengovsg/FormSG/pull/3284)
- fix(deps): bump winston from 3.3.3 to 3.4.0 [`#3282`](https://github.com/opengovsg/FormSG/pull/3282)
- chore(deps-dev): bump @types/uid-generator from 2.0.2 to 2.0.3 [`#3281`](https://github.com/opengovsg/FormSG/pull/3281)
- chore(deps-dev): bump @types/jest from 27.0.3 to 27.4.0 [`#3279`](https://github.com/opengovsg/FormSG/pull/3279)
- fix(deps): bump aws-sdk from 2.1053.0 to 2.1055.0 [`#3277`](https://github.com/opengovsg/FormSG/pull/3277)
- chore(deps-dev): bump @opengovsg/mockpass from 2.7.9 to 2.7.10 [`#3276`](https://github.com/opengovsg/FormSG/pull/3276)
- fix(deps): bump opossum from 6.2.1 to 6.3.0 [`#3274`](https://github.com/opengovsg/FormSG/pull/3274)
- chore(deps-dev): bump supertest from 6.1.6 to 6.2.1 [`#3273`](https://github.com/opengovsg/FormSG/pull/3273)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#3270`](https://github.com/opengovsg/FormSG/pull/3270)
- fix(deps): bump helmet from 4.6.0 to 5.0.1 [`#3255`](https://github.com/opengovsg/FormSG/pull/3255)
- build: release v5.40.0 [`#3271`](https://github.com/opengovsg/FormSG/pull/3271)
- Revert "Merge pull request #3331 from opengovsg/release-5.41.0" [`05abe95`](https://github.com/opengovsg/FormSG/commit/05abe9563ef69fc0f5b82fd7b2387abda77de630)
- chore: bump version to 5.41.1 [`0a2e8c8`](https://github.com/opengovsg/FormSG/commit/0a2e8c8cd1e6c35bd02940c718f5444f24cb7949)
- chore: bump version to 5.41.0 [`0cde0bf`](https://github.com/opengovsg/FormSG/commit/0cde0bf9607f7e4166535dd526baea2c7429f2f4)

#### [v5.40.0](https://github.com/opengovsg/FormSG/compare/v5.39.1...v5.40.0)

> 11 January 2022

- fix(deps): bump busboy from 0.3.1 to 1.3.0 [`#3239`](https://github.com/opengovsg/FormSG/pull/3239)
- chore(deps-dev): bump lint-staged from 12.1.5 to 12.1.7 [`#3268`](https://github.com/opengovsg/FormSG/pull/3268)
- fix(deps): bump fp-ts from 2.11.5 to 2.11.7 [`#3267`](https://github.com/opengovsg/FormSG/pull/3267)
- chore(deps-dev): bump eslint-plugin-jest from 25.3.0 to 25.3.4 [`#3266`](https://github.com/opengovsg/FormSG/pull/3266)
- fix(deps): bump aws-sdk from 2.1051.0 to 2.1053.0 [`#3265`](https://github.com/opengovsg/FormSG/pull/3265)
- chore(deps-dev): bump @types/uuid from 8.3.3 to 8.3.4 [`#3264`](https://github.com/opengovsg/FormSG/pull/3264)
- fix(deps): bump type-fest from 2.8.0 to 2.9.0 in /shared [`#3263`](https://github.com/opengovsg/FormSG/pull/3263)
- chore(deps-dev): bump type-fest from 2.8.0 to 2.9.0 [`#3259`](https://github.com/opengovsg/FormSG/pull/3259)
- chore(deps-dev): bump csv-parse from 5.0.3 to 5.0.4 [`#3258`](https://github.com/opengovsg/FormSG/pull/3258)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#3257`](https://github.com/opengovsg/FormSG/pull/3257)
- fix(deps): bump http-status-codes from 2.1.4 to 2.2.0 [`#3256`](https://github.com/opengovsg/FormSG/pull/3256)
- chore(deps-dev): bump htmlhint from 1.0.0 to 1.1.0 [`#3254`](https://github.com/opengovsg/FormSG/pull/3254)
- fix(deps): bump date-fns from 2.27.0 to 2.28.0 [`#3253`](https://github.com/opengovsg/FormSG/pull/3253)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.13 to 1.4.14 [`#3252`](https://github.com/opengovsg/FormSG/pull/3252)
- chore(deps-dev): bump @types/validator from 13.7.0 to 13.7.1 [`#3251`](https://github.com/opengovsg/FormSG/pull/3251)
- fix(deps): bump mongoose from 5.13.13 to 5.13.14 [`#3250`](https://github.com/opengovsg/FormSG/pull/3250)
- chore(deps-dev): bump concurrently from 6.5.1 to 7.0.0 [`#3248`](https://github.com/opengovsg/FormSG/pull/3248)
- fix(deps): bump @babel/runtime from 7.16.5 to 7.16.7 [`#3249`](https://github.com/opengovsg/FormSG/pull/3249)
- chore(deps-dev): bump @babel/core from 7.16.5 to 7.16.7 [`#3246`](https://github.com/opengovsg/FormSG/pull/3246)
- chore(deps-dev): bump @types/node from 17.0.7 to 17.0.8 [`#3247`](https://github.com/opengovsg/FormSG/pull/3247)
- chore(deps-dev): bump eslint-plugin-import from 2.25.3 to 2.25.4 [`#3245`](https://github.com/opengovsg/FormSG/pull/3245)
- fix(deps): bump aws-sdk from 2.1048.0 to 2.1051.0 [`#3244`](https://github.com/opengovsg/FormSG/pull/3244)
- chore(deps-dev): bump core-js from 3.20.0 to 3.20.2 [`#3238`](https://github.com/opengovsg/FormSG/pull/3238)
- chore(deps-dev): bump lint-staged from 12.1.3 to 12.1.5 [`#3242`](https://github.com/opengovsg/FormSG/pull/3242)
- chore(deps-dev): bump @babel/preset-env from 7.16.5 to 7.16.7 [`#3243`](https://github.com/opengovsg/FormSG/pull/3243)
- chore(deps-dev): bump @types/node from 17.0.2 to 17.0.7 [`#3241`](https://github.com/opengovsg/FormSG/pull/3241)
- chore(deps-dev): bump ts-essentials from 9.0.0 to 9.1.2 [`#3236`](https://github.com/opengovsg/FormSG/pull/3236)
- chore: merge release v5.39.1 back to develop (update package-lock.json back to v1) [`#3222`](https://github.com/opengovsg/FormSG/pull/3222)
- fix(deps): bump date-fns from 2.27.0 to 2.28.0 in /shared [`#3232`](https://github.com/opengovsg/FormSG/pull/3232)
- build: hotfix release v5.39.1 [`#3220`](https://github.com/opengovsg/FormSG/pull/3220)
- fix: revert mongoose v6.0.13 and related dependency update, update mongoose to v5.13.13 [`#3219`](https://github.com/opengovsg/FormSG/pull/3219)
- chore(deps-dev): bump @types/node from 17.0.1 to 17.0.2 [`#3218`](https://github.com/opengovsg/FormSG/pull/3218)
- fix(deps): bump aws-sdk from 2.1046.0 to 2.1047.0 [`#3217`](https://github.com/opengovsg/FormSG/pull/3217)
- build: Release v5.39.0 [`#3214`](https://github.com/opengovsg/FormSG/pull/3214)
- chore: bump version to v5.40.0 [`b8d19a6`](https://github.com/opengovsg/FormSG/commit/b8d19a61a9bd8f4fb16e7275ef3d3a0efb631d48)

#### [v5.39.1](https://github.com/opengovsg/FormSG/compare/v5.39.0...v5.39.1)

> 22 December 2021

- fix: revert mongoose v6.0.13 and related dependency update, update mongoose to v5.13.13 [`#3219`](https://github.com/opengovsg/FormSG/pull/3219)
- chore: bump version to v5.39.1 [`4deeba2`](https://github.com/opengovsg/FormSG/commit/4deeba26235c4d0b6b06d50df6132679ff77e838)

#### [v5.39.0](https://github.com/opengovsg/FormSG/compare/v5.38.1...v5.39.0)

> 21 December 2021

- chore: merge hotfix release 5.38.1 back to develop [`#3208`](https://github.com/opengovsg/FormSG/pull/3208)
- chore(deps-dev): bump @types/node from 17.0.0 to 17.0.1 [`#3211`](https://github.com/opengovsg/FormSG/pull/3211)
- build: hotfix release 5.38.1 - update datadog agent to 7.32.1 [`#3207`](https://github.com/opengovsg/FormSG/pull/3207)
- chore(deps-dev): bump concurrently from 6.4.0 to 6.5.1 [`#3204`](https://github.com/opengovsg/FormSG/pull/3204)
- fix(deps): bump express from 4.17.1 to 4.17.2 [`#3205`](https://github.com/opengovsg/FormSG/pull/3205)
- chore(deps-dev): bump lint-staged from 12.1.2 to 12.1.3 [`#3206`](https://github.com/opengovsg/FormSG/pull/3206)
- chore(deps-dev): bump @types/node from 14.18.0 to 17.0.0 [`#3201`](https://github.com/opengovsg/FormSG/pull/3201)
- chore(deps-dev): bump core-js from 3.19.3 to 3.20.0 [`#3203`](https://github.com/opengovsg/FormSG/pull/3203)
- fix(deps): bump twilio from 3.71.3 to 3.72.0 [`#3202`](https://github.com/opengovsg/FormSG/pull/3202)
- chore: attempt adding explicit branch to run PR actions on [`#3198`](https://github.com/opengovsg/FormSG/pull/3198)
- fix(deps): bump type-fest from 1.4.0 to 2.8.0 in /shared [`#3197`](https://github.com/opengovsg/FormSG/pull/3197)
- chore(deps-dev): bump eslint-plugin-prettier in /shared [`#3196`](https://github.com/opengovsg/FormSG/pull/3196)
- fix(deps): bump libphonenumber-js from 1.9.43 to 1.9.44 in /shared [`#3195`](https://github.com/opengovsg/FormSG/pull/3195)
- chore(deps-dev): bump @types/lodash from 4.14.177 to 4.14.178 in /shared [`#3193`](https://github.com/opengovsg/FormSG/pull/3193)
- fix(deps): bump date-fns from 2.26.0 to 2.27.0 in /shared [`#3194`](https://github.com/opengovsg/FormSG/pull/3194)
- chore: enable dependabot for /shared directory [`#3191`](https://github.com/opengovsg/FormSG/pull/3191)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#3192`](https://github.com/opengovsg/FormSG/pull/3192)
- chore(deps-dev): bump @babel/preset-env from 7.16.4 to 7.16.5 [`#3189`](https://github.com/opengovsg/FormSG/pull/3189)
- build: merge release 5.38.0 into develop [`#3184`](https://github.com/opengovsg/FormSG/pull/3184)
- chore(deps-dev): bump @babel/core from 7.16.0 to 7.16.5 [`#3188`](https://github.com/opengovsg/FormSG/pull/3188)
- fix(deps): bump mongodb from 4.2.1 to 4.2.2 [`#3186`](https://github.com/opengovsg/FormSG/pull/3186)
- fix(deps): bump @babel/runtime from 7.16.3 to 7.16.5 [`#3187`](https://github.com/opengovsg/FormSG/pull/3187)
- feat: add Twilio credentials to forms endpoints [`#3039`](https://github.com/opengovsg/FormSG/pull/3039)
- feat(deps): update mongoose to v6.0.13, update mongoose dependencies likewise [`#3093`](https://github.com/opengovsg/FormSG/pull/3093)
- build: release 5.38.0 [`#3177`](https://github.com/opengovsg/FormSG/pull/3177)
- fix: upgrade date-fns from 2.23.0 to 2.26.0 [`#3182`](https://github.com/opengovsg/FormSG/pull/3182)
- fix: upgrade libphonenumber-js from 1.9.23 to 1.9.43 [`#3181`](https://github.com/opengovsg/FormSG/pull/3181)
- fix: upgrade zod from 3.7.2 to 3.11.6 [`#3180`](https://github.com/opengovsg/FormSG/pull/3180)
- build: Release 5.37.1 hotfix [`#3152`](https://github.com/opengovsg/FormSG/pull/3152)
- build: Release 5.37.0 [`#3148`](https://github.com/opengovsg/FormSG/pull/3148)
- chore: bump version to v5.39.0 [`6fd984e`](https://github.com/opengovsg/FormSG/commit/6fd984e7706a40bedfd31c38728d5414b6ef813b)

#### [v5.38.1](https://github.com/opengovsg/FormSG/compare/v5.38.0...v5.38.1)

> 20 December 2021

- chore: bump version to v5.38.1 [`b8e8082`](https://github.com/opengovsg/FormSG/commit/b8e80825f7d27680e638ddeeb842093dbb82e13d)
- fix(ebextensions): update datadog agent to 7.32.3 to fix log4j vuln [`2c1fa3b`](https://github.com/opengovsg/FormSG/commit/2c1fa3b14648c29a06dd9f449b1b1014ede03fe7)

#### [v5.38.0](https://github.com/opengovsg/FormSG/compare/v5.37.1...v5.38.0)

> 13 December 2021

- chore: allow forked PRs to run our github action workflows [`#3175`](https://github.com/opengovsg/FormSG/pull/3175)
- chore(deps-dev): bump typescript from 4.5.2 to 4.5.3 [`#3174`](https://github.com/opengovsg/FormSG/pull/3174)
- fix(deps): bump body-parser from 1.19.0 to 1.19.1 [`#3172`](https://github.com/opengovsg/FormSG/pull/3172)
- fix(deps): bump aws-sdk from 2.1044.0 to 2.1046.0 [`#3173`](https://github.com/opengovsg/FormSG/pull/3173)
- fix(deps): bump @sentry/browser from 6.16.0 to 6.16.1 [`#3170`](https://github.com/opengovsg/FormSG/pull/3170)
- fix(deps): bump @sentry/integrations from 6.16.0 to 6.16.1 [`#3169`](https://github.com/opengovsg/FormSG/pull/3169)
- chore(deps-dev): bump @types/lodash from 4.14.177 to 4.14.178 [`#3163`](https://github.com/opengovsg/FormSG/pull/3163)
- chore: remove e2e tests [`#3146`](https://github.com/opengovsg/FormSG/pull/3146)
- feat: twilio sms webhook with celebrate validation [`#3157`](https://github.com/opengovsg/FormSG/pull/3157)
- feat: enable M series FIN validation [`#3162`](https://github.com/opengovsg/FormSG/pull/3162)
- fix(deps): bump @sentry/integrations from 6.15.0 to 6.16.0 [`#3161`](https://github.com/opengovsg/FormSG/pull/3161)
- fix(deps): bump aws-sdk from 2.1043.0 to 2.1044.0 [`#3160`](https://github.com/opengovsg/FormSG/pull/3160)
- fix(deps): bump @sentry/browser from 6.15.0 to 6.16.0 [`#3158`](https://github.com/opengovsg/FormSG/pull/3158)
- build: merge release 5.37.1 into develop [`#3153`](https://github.com/opengovsg/FormSG/pull/3153)
- fix(ci/deploy): set truncated description during ELB deployment [`#3147`](https://github.com/opengovsg/FormSG/pull/3147)
- feat: Add prefill support for singpass forms with redirects [`#3139`](https://github.com/opengovsg/FormSG/pull/3139)
- chore(deps-dev): bump core-js from 3.19.2 to 3.19.3 [`#3149`](https://github.com/opengovsg/FormSG/pull/3149)
- chore(deps-dev): bump jest-mock-axios from 4.4.1 to 4.5.0 [`#3150`](https://github.com/opengovsg/FormSG/pull/3150)
- chore: bump version to 5.38.0 [`8061e99`](https://github.com/opengovsg/FormSG/commit/8061e991b330e75bcc5fb9bc1869e8080a4900f3)

#### [v5.37.1](https://github.com/opengovsg/FormSG/compare/v5.37.0...v5.37.1)

> 7 December 2021

- Revert "feat: Add twilio webhook endpoint for failed SMS deliveries (#3110)" [`70d81e0`](https://github.com/opengovsg/FormSG/commit/70d81e0319536bab8df17166d697ecd90c8d508e)
- chore: bump version to 5.37.1 [`984b16c`](https://github.com/opengovsg/FormSG/commit/984b16cd07778052a36760c241100f5ffd0cd9ae)

#### [v5.37.0](https://github.com/opengovsg/FormSG/compare/v5.36.0...v5.37.0)

> 6 December 2021

- feat: Add twilio webhook endpoint for failed SMS deliveries [`#3110`](https://github.com/opengovsg/FormSG/pull/3110)
- chore(ci): add lint and build stages to GA CI, update mergify CI [`#3144`](https://github.com/opengovsg/FormSG/pull/3144)
- chore(deps-dev): bump prettier from 2.5.0 to 2.5.1 [`#3142`](https://github.com/opengovsg/FormSG/pull/3142)
- chore(deps-dev): bump @types/node from 14.17.34 to 14.18.0 [`#3141`](https://github.com/opengovsg/FormSG/pull/3141)
- fix(deps): bump aws-sdk from 2.1041.0 to 2.1043.0 [`#3140`](https://github.com/opengovsg/FormSG/pull/3140)
- fix(deps): bump libphonenumber-js from 1.9.43 to 1.9.44 [`#3143`](https://github.com/opengovsg/FormSG/pull/3143)
- fix(deps): bump aws-sdk from 2.1040.0 to 2.1041.0 [`#3137`](https://github.com/opengovsg/FormSG/pull/3137)
- fix(deps): bump twilio from 3.71.2 to 3.71.3 [`#3138`](https://github.com/opengovsg/FormSG/pull/3138)
- build: Release 5.36.0 [`#3090`](https://github.com/opengovsg/FormSG/pull/3090)
- chore: bump version to 5.36.0 [`2701022`](https://github.com/opengovsg/FormSG/commit/27010229fce32bd6a45c54cd91169766324693d7)
- chore: bump version to 5.37.0 [`fc45c59`](https://github.com/opengovsg/FormSG/commit/fc45c5980db6f5c18b7d4ef3a58ee9908bb87b32)

#### [v5.36.0](https://github.com/opengovsg/FormSG/compare/v5.35.0...v5.36.0)

> 2 December 2021

- feat: migrate CI pipeline to github actions [`#3120`](https://github.com/opengovsg/FormSG/pull/3120)
- fix(deps): bump aws-sdk from 2.1039.0 to 2.1040.0 [`#3123`](https://github.com/opengovsg/FormSG/pull/3123)
- chore(deps-dev): bump type-fest from 2.6.0 to 2.8.0 [`#3122`](https://github.com/opengovsg/FormSG/pull/3122)
- fix(deps): bump angular-ui-router from 1.0.29 to 1.0.30 [`#3121`](https://github.com/opengovsg/FormSG/pull/3121)
- docs: update README.md to bring webhooks out of beta [`#3108`](https://github.com/opengovsg/FormSG/pull/3108)
- chore(ci): add semantic.yml to modify CI behaviour [`#3109`](https://github.com/opengovsg/FormSG/pull/3109)
- fix(deps): bump aws-sdk from 2.1037.0 to 2.1039.0 [`#3118`](https://github.com/opengovsg/FormSG/pull/3118)
- fix(deps): bump date-fns from 2.26.0 to 2.27.0 [`#3117`](https://github.com/opengovsg/FormSG/pull/3117)
- chore(deps-dev): bump core-js from 3.19.1 to 3.19.2 [`#3115`](https://github.com/opengovsg/FormSG/pull/3115)
- chore(deps-dev): bump jest-extended from 1.1.0 to 1.2.0 [`#3114`](https://github.com/opengovsg/FormSG/pull/3114)
- chore(deps-dev): bump htmlhint from 0.16.3 to 1.0.0 [`#3105`](https://github.com/opengovsg/FormSG/pull/3105)
- fix(deps): bump aws-sdk from 2.1036.0 to 2.1037.0 [`#3106`](https://github.com/opengovsg/FormSG/pull/3106)
- fix(deps): bump nodemailer from 6.7.1 to 6.7.2 [`#3104`](https://github.com/opengovsg/FormSG/pull/3104)
- chore(deps-dev): bump prettier from 2.4.1 to 2.5.0 [`#3102`](https://github.com/opengovsg/FormSG/pull/3102)
- fix(deps): bump aws-sdk from 2.1035.0 to 2.1036.0 [`#3101`](https://github.com/opengovsg/FormSG/pull/3101)
- fix(deps): bump aws-sdk from 2.1034.0 to 2.1035.0 [`#3097`](https://github.com/opengovsg/FormSG/pull/3097)
- chore(deps-dev): bump htmlhint from 0.16.1 to 0.16.3 [`#3098`](https://github.com/opengovsg/FormSG/pull/3098)
- fix(deps): bump aws-sdk from 2.1033.0 to 2.1034.0 [`#3096`](https://github.com/opengovsg/FormSG/pull/3096)
- chore(deps-dev): bump eslint-plugin-jest from 25.2.4 to 25.3.0 [`#3095`](https://github.com/opengovsg/FormSG/pull/3095)
- chore(deps-dev): bump type-fest from 2.5.4 to 2.6.0 [`#3094`](https://github.com/opengovsg/FormSG/pull/3094)
- chore(deps-dev): bump lint-staged from 12.1.1 to 12.1.2 [`#3089`](https://github.com/opengovsg/FormSG/pull/3089)
- chore: merge release v5.35.0 back to develop [`#3057`](https://github.com/opengovsg/FormSG/pull/3057)
- chore(deps-dev): bump csv-parse from 5.0.2 to 5.0.3 [`#3085`](https://github.com/opengovsg/FormSG/pull/3085)
- fix(deps): bump date-fns from 2.25.0 to 2.26.0 [`#3084`](https://github.com/opengovsg/FormSG/pull/3084)
- chore(deps-dev): bump lint-staged from 12.0.3 to 12.1.1 [`#3088`](https://github.com/opengovsg/FormSG/pull/3088)
- fix(deps): bump neverthrow from 4.3.0 to 4.3.1 [`#3087`](https://github.com/opengovsg/FormSG/pull/3087)
- fix(deps): bump aws-sdk from 2.1032.0 to 2.1033.0 [`#3086`](https://github.com/opengovsg/FormSG/pull/3086)
- fix(deps): bump cookie-parser from 1.4.5 to 1.4.6 [`#3071`](https://github.com/opengovsg/FormSG/pull/3071)
- chore(deps-dev): bump csv-parse from 4.16.3 to 5.0.2 [`#3072`](https://github.com/opengovsg/FormSG/pull/3072)
- chore(deps-dev): bump lint-staged from 12.0.2 to 12.0.3 [`#3083`](https://github.com/opengovsg/FormSG/pull/3083)
- chore(deps-dev): bump core-js from 3.19.0 to 3.19.1 [`#3082`](https://github.com/opengovsg/FormSG/pull/3082)
- fix(deps): bump aws-sdk from 2.1031.0 to 2.1032.0 [`#3081`](https://github.com/opengovsg/FormSG/pull/3081)
- chore(deps-dev): bump @types/node from 14.17.33 to 14.17.34 [`#3080`](https://github.com/opengovsg/FormSG/pull/3080)
- chore(deps-dev): bump @types/jest from 27.0.2 to 27.0.3 [`#3079`](https://github.com/opengovsg/FormSG/pull/3079)
- chore(deps-dev): bump htmlhint from 0.16.0 to 0.16.1 [`#3076`](https://github.com/opengovsg/FormSG/pull/3076)
- chore(deps-dev): bump @types/validator from 13.6.6 to 13.7.0 [`#3078`](https://github.com/opengovsg/FormSG/pull/3078)
- fix(deps): bump express-rate-limit from 5.5.0 to 5.5.1 [`#3077`](https://github.com/opengovsg/FormSG/pull/3077)
- chore(deps-dev): bump typescript from 4.4.4 to 4.5.2 [`#3074`](https://github.com/opengovsg/FormSG/pull/3074)
- chore(deps-dev): bump @types/uuid from 8.3.1 to 8.3.3 [`#3075`](https://github.com/opengovsg/FormSG/pull/3075)
- chore(deps-dev): bump concurrently from 6.3.0 to 6.4.0 [`#3073`](https://github.com/opengovsg/FormSG/pull/3073)
- fix(deps): bump twilio from 3.71.1 to 3.71.2 [`#3069`](https://github.com/opengovsg/FormSG/pull/3069)
- fix(deps): bump aws-sdk from 2.1019.0 to 2.1031.0 [`#3068`](https://github.com/opengovsg/FormSG/pull/3068)
- chore(deps-dev): bump eslint-plugin-jest from 25.2.2 to 25.2.4 [`#3066`](https://github.com/opengovsg/FormSG/pull/3066)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#3063`](https://github.com/opengovsg/FormSG/pull/3063)
- fix(deps): bump @sentry/integrations from 6.13.3 to 6.15.0 [`#3065`](https://github.com/opengovsg/FormSG/pull/3065)
- chore(deps-dev): bump @types/node from 14.17.32 to 14.17.33 [`#3064`](https://github.com/opengovsg/FormSG/pull/3064)
- chore(deps-dev): bump eslint-plugin-import from 2.25.2 to 2.25.3 [`#3062`](https://github.com/opengovsg/FormSG/pull/3062)
- fix(deps): bump libphonenumber-js from 1.9.39 to 1.9.43 [`#3061`](https://github.com/opengovsg/FormSG/pull/3061)
- chore(deps-dev): bump @babel/preset-env from 7.16.0 to 7.16.4 [`#3060`](https://github.com/opengovsg/FormSG/pull/3060)
- chore(deps-dev): bump type-fest from 2.5.2 to 2.5.4 [`#3059`](https://github.com/opengovsg/FormSG/pull/3059)
- fix(deps): bump bson-ext from 2.0.5 to 2.0.6 [`#3058`](https://github.com/opengovsg/FormSG/pull/3058)
- build: release v5.35.0 [`#3056`](https://github.com/opengovsg/FormSG/pull/3056)
- chore: bump version to 5.36.0 [`574c1e4`](https://github.com/opengovsg/FormSG/commit/574c1e4955aaf01f5914eae7db3a0005677e46b3)

#### [v5.35.0](https://github.com/opengovsg/FormSG/compare/v5.34.0...v5.35.0)

> 17 November 2021

- fix(deps): bump @sentry/browser from 6.13.3 to 6.15.0 [`#3052`](https://github.com/opengovsg/FormSG/pull/3052)
- fix(deps): bump web-streams-polyfill from 3.1.1 to 3.2.0 [`#3051`](https://github.com/opengovsg/FormSG/pull/3051)
- fix(deps): bump moment-timezone from 0.5.33 to 0.5.34 [`#3053`](https://github.com/opengovsg/FormSG/pull/3053)
- chore(deps-dev): bump lint-staged from 11.2.6 to 12.0.2 [`#3055`](https://github.com/opengovsg/FormSG/pull/3055)
- fix(deps): bump @babel/runtime from 7.16.0 to 7.16.3 [`#3054`](https://github.com/opengovsg/FormSG/pull/3054)
- fix(deps): bump nodemailer from 6.7.0 to 6.7.1 [`#3050`](https://github.com/opengovsg/FormSG/pull/3050)
- fix(deps): bump twilio from 3.70.0 to 3.71.1 [`#3049`](https://github.com/opengovsg/FormSG/pull/3049)
- fix(deps): bump hot-shots from 8.5.2 to 9.0.0 [`#3018`](https://github.com/opengovsg/FormSG/pull/3018)
- chore: merge release v5.34.0 back to develop [`#3043`](https://github.com/opengovsg/FormSG/pull/3043)
- build: release v5.34.0 [`#3042`](https://github.com/opengovsg/FormSG/pull/3042)
- build: Release 5.33.0 [`#3014`](https://github.com/opengovsg/FormSG/pull/3014)
- chore: bump version to v5.35.0 [`567478d`](https://github.com/opengovsg/FormSG/commit/567478d0bda03f898780b31051a17dd837106c35)

#### [v5.34.0](https://github.com/opengovsg/FormSG/compare/v5.33.0...v5.34.0)

> 9 November 2021

- feat: log sessionUserId in all encrypt-submission controllers [`#3041`](https://github.com/opengovsg/FormSG/pull/3041)
- fix(deps): bump node-notifier from 8.0.0 to 8.0.2 [`#3035`](https://github.com/opengovsg/FormSG/pull/3035)
- fix(deps): bump tar from 6.0.2 to 6.1.11 [`#3034`](https://github.com/opengovsg/FormSG/pull/3034)
- fix(deps): bump color-string from 1.5.3 to 1.6.0 [`#3033`](https://github.com/opengovsg/FormSG/pull/3033)
- fix(deps): bump tmpl from 1.0.4 to 1.0.5 [`#3032`](https://github.com/opengovsg/FormSG/pull/3032)
- fix(deps): bump path-parse from 1.0.6 to 1.0.7 [`#3031`](https://github.com/opengovsg/FormSG/pull/3031)
- build(deps): bump validator from 13.6.0 to 13.7.0 in /shared [`#3029`](https://github.com/opengovsg/FormSG/pull/3029)
- fix(deps): bump aws-sdk from 2.1018.0 to 2.1019.0 [`#3025`](https://github.com/opengovsg/FormSG/pull/3025)
- build: merge release 5.33.0 into develop [`#3022`](https://github.com/opengovsg/FormSG/pull/3022)
- fix(deps): bump validator from 13.6.0 to 13.7.0 [`#3023`](https://github.com/opengovsg/FormSG/pull/3023)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#3020`](https://github.com/opengovsg/FormSG/pull/3020)
- fix(deps): bump @babel/runtime from 7.15.4 to 7.16.0 [`#3021`](https://github.com/opengovsg/FormSG/pull/3021)
- chore(deps-dev): bump @babel/core from 7.15.8 to 7.16.0 [`#3017`](https://github.com/opengovsg/FormSG/pull/3017)
- fix(deps): bump aws-sdk from 2.1016.0 to 2.1018.0 [`#3009`](https://github.com/opengovsg/FormSG/pull/3009)
- chore(deps-dev): bump @babel/preset-env from 7.15.8 to 7.16.0 [`#3016`](https://github.com/opengovsg/FormSG/pull/3016)
- chore(deps-dev): bump @types/validator from 13.6.5 to 13.6.6 [`#3011`](https://github.com/opengovsg/FormSG/pull/3011)
- chore(deps-dev): bump htmlhint from 0.15.2 to 0.16.0 [`#3010`](https://github.com/opengovsg/FormSG/pull/3010)
- chore: bump version to v5.34.0 [`2d435ca`](https://github.com/opengovsg/FormSG/commit/2d435cadfcfa5309f86967deb5416ed83c25534f)

#### [v5.33.0](https://github.com/opengovsg/FormSG/compare/v5.32.0...v5.33.0)

> 1 November 2021

- fix(deps): bump aws-sdk from 2.1015.0 to 2.1016.0 [`#3008`](https://github.com/opengovsg/FormSG/pull/3008)
- chore: merge release v5.32.0 into develop [`#2991`](https://github.com/opengovsg/FormSG/pull/2991)
- chore(deps-dev): bump type-fest from 2.5.1 to 2.5.2 [`#3005`](https://github.com/opengovsg/FormSG/pull/3005)
- fix(deps): bump libphonenumber-js from 1.9.38 to 1.9.39 [`#3004`](https://github.com/opengovsg/FormSG/pull/3004)
- chore(deps-dev): bump lint-staged from 11.2.5 to 11.2.6 [`#3003`](https://github.com/opengovsg/FormSG/pull/3003)
- fix(deps): bump aws-sdk from 2.1014.0 to 2.1015.0 [`#3002`](https://github.com/opengovsg/FormSG/pull/3002)
- fix(deps): bump zod from 3.11.4 to 3.11.6 [`#3001`](https://github.com/opengovsg/FormSG/pull/3001)
- fix(deps): bump aws-sdk from 2.1013.0 to 2.1014.0 [`#2993`](https://github.com/opengovsg/FormSG/pull/2993)
- fix(deps): bump axios from 0.23.0 to 0.24.0 [`#2996`](https://github.com/opengovsg/FormSG/pull/2996)
- chore(deps-dev): bump @types/node from 14.17.30 to 14.17.32 [`#2995`](https://github.com/opengovsg/FormSG/pull/2995)
- chore(deps-dev): bump lint-staged from 11.2.4 to 11.2.5 [`#2994`](https://github.com/opengovsg/FormSG/pull/2994)
- build: release v5.32.0 [`#2989`](https://github.com/opengovsg/FormSG/pull/2989)
- build: Release 5.31.0 [`#2949`](https://github.com/opengovsg/FormSG/pull/2949)
- chore: bump version to 5.33.0 [`53ffe1a`](https://github.com/opengovsg/FormSG/commit/53ffe1a248442b0a7505e505fdf06673ddb9c224)

#### [v5.32.0](https://github.com/opengovsg/FormSG/compare/v5.31.0...v5.32.0)

> 26 October 2021

- fix(deps): bump zod from 3.11.3 to 3.11.4 [`#2988`](https://github.com/opengovsg/FormSG/pull/2988)
- chore(deps-dev): bump core-js from 3.18.3 to 3.19.0 [`#2987`](https://github.com/opengovsg/FormSG/pull/2987)
- chore(deps-dev): bump @types/node from 14.17.29 to 14.17.30 [`#2986`](https://github.com/opengovsg/FormSG/pull/2986)
- chore(deps-dev): bump @types/busboy from 0.3.0 to 0.3.1 [`#2979`](https://github.com/opengovsg/FormSG/pull/2979)
- fix(deps): bump zod from 3.10.3 to 3.11.3 [`#2981`](https://github.com/opengovsg/FormSG/pull/2981)
- chore(deps-dev): bump lint-staged from 11.2.3 to 11.2.4 [`#2982`](https://github.com/opengovsg/FormSG/pull/2982)
- chore(deps-dev): bump @types/validator from 13.6.4 to 13.6.5 [`#2980`](https://github.com/opengovsg/FormSG/pull/2980)
- chore(deps-dev): bump eslint-plugin-import from 2.24.2 to 2.25.2 [`#2976`](https://github.com/opengovsg/FormSG/pull/2976)
- chore(deps-dev): bump @types/node from 14.17.27 to 14.17.29 [`#2977`](https://github.com/opengovsg/FormSG/pull/2977)
- chore(deps-dev): bump babel-loader from 8.2.2 to 8.2.3 [`#2978`](https://github.com/opengovsg/FormSG/pull/2978)
- chore(deps-dev): bump ts-node from 10.3.0 to 10.4.0 [`#2975`](https://github.com/opengovsg/FormSG/pull/2975)
- fix(deps): bump aws-sdk from 2.1011.0 to 2.1013.0 [`#2973`](https://github.com/opengovsg/FormSG/pull/2973)
- chore(deps-dev): bump husky from 7.0.2 to 7.0.4 [`#2969`](https://github.com/opengovsg/FormSG/pull/2969)
- fix(deps): bump convict from 6.2.0 to 6.2.1 [`#2970`](https://github.com/opengovsg/FormSG/pull/2970)
- chore(deps-dev): bump eslint-plugin-jest from 25.0.5 to 25.2.2 [`#2963`](https://github.com/opengovsg/FormSG/pull/2963)
- chore(deps-dev): bump @types/busboy from 0.2.4 to 0.3.0 [`#2961`](https://github.com/opengovsg/FormSG/pull/2961)
- fix(deps): bump neverthrow from 4.2.2 to 4.3.0 [`#2968`](https://github.com/opengovsg/FormSG/pull/2968)
- fix(deps): bump zod from 3.9.8 to 3.10.3 [`#2966`](https://github.com/opengovsg/FormSG/pull/2966)
- chore(deps-dev): bump @types/node from 14.17.23 to 14.17.27 [`#2965`](https://github.com/opengovsg/FormSG/pull/2965)
- chore(deps-dev): bump @types/validator from 13.6.3 to 13.6.4 [`#2964`](https://github.com/opengovsg/FormSG/pull/2964)
- fix(deps): bump winston-cloudwatch from 3.1.0 to 3.1.1 [`#2962`](https://github.com/opengovsg/FormSG/pull/2962)
- chore(deps-dev): bump stylelint-config-prettier from 8.0.2 to 9.0.3 [`#2946`](https://github.com/opengovsg/FormSG/pull/2946)
- fix(deps): bump fp-ts from 2.11.4 to 2.11.5 [`#2960`](https://github.com/opengovsg/FormSG/pull/2960)
- fix(deps): bump aws-sdk from 2.1004.0 to 2.1011.0 [`#2958`](https://github.com/opengovsg/FormSG/pull/2958)
- chore(deps-dev): bump jest-extended from 1.0.0 to 1.1.0 [`#2959`](https://github.com/opengovsg/FormSG/pull/2959)
- chore(deps-dev): bump typescript from 4.4.3 to 4.4.4 [`#2957`](https://github.com/opengovsg/FormSG/pull/2957)
- fix(deps): bump twilio from 3.69.0 to 3.70.0 [`#2955`](https://github.com/opengovsg/FormSG/pull/2955)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.11 to 1.4.13 [`#2956`](https://github.com/opengovsg/FormSG/pull/2956)
- fix(deps): bump libphonenumber-js from 1.9.37 to 1.9.38 [`#2954`](https://github.com/opengovsg/FormSG/pull/2954)
- fix(deps): bump axios from 0.21.4 to 0.23.0 [`#2937`](https://github.com/opengovsg/FormSG/pull/2937)
- chore(deps-dev): bump @opengovsg/mockpass from 2.7.8 to 2.7.9 [`#2953`](https://github.com/opengovsg/FormSG/pull/2953)
- chore(deps-dev): bump type-fest from 2.5.0 to 2.5.1 [`#2952`](https://github.com/opengovsg/FormSG/pull/2952)
- chore(deps-dev): bump jest-extended from 0.11.5 to 1.0.0 [`#2931`](https://github.com/opengovsg/FormSG/pull/2931)
- build: merge release 5.31.0 into develop [`#2951`](https://github.com/opengovsg/FormSG/pull/2951)
- chore: bump version to v5.32.0 [`7c01749`](https://github.com/opengovsg/FormSG/commit/7c017494d6ce980f77e035896322f032ab3be16e)

#### [v5.31.0](https://github.com/opengovsg/FormSG/compare/v5.30.0...v5.31.0)

> 19 October 2021

- chore(deps): bump vm2 to 3.9.4 in package-lock [`#2950`](https://github.com/opengovsg/FormSG/pull/2950)
- chore: update TOU [`#2948`](https://github.com/opengovsg/FormSG/pull/2948)
- chore(deps-dev): bump @types/node from 14.17.22 to 14.17.23 [`#2942`](https://github.com/opengovsg/FormSG/pull/2942)
- chore(deps-dev): bump core-js from 3.18.2 to 3.18.3 [`#2940`](https://github.com/opengovsg/FormSG/pull/2940)
- chore(deps-dev): bump eslint-plugin-jest from 25.0.1 to 25.0.5 [`#2938`](https://github.com/opengovsg/FormSG/pull/2938)
- chore(deps-dev): bump @types/node from 14.17.21 to 14.17.22 [`#2936`](https://github.com/opengovsg/FormSG/pull/2936)
- fix(deps): bump express-rate-limit from 5.4.1 to 5.5.0 [`#2935`](https://github.com/opengovsg/FormSG/pull/2935)
- chore(deps-dev): bump type-fest from 2.3.4 to 2.5.0 [`#2932`](https://github.com/opengovsg/FormSG/pull/2932)
- chore(deps-dev): bump ts-node from 10.2.1 to 10.3.0 [`#2933`](https://github.com/opengovsg/FormSG/pull/2933)
- feat/fin: reference implementation for M-series FIN numbers [`#2930`](https://github.com/opengovsg/FormSG/pull/2930)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#2927`](https://github.com/opengovsg/FormSG/pull/2927)
- fix(deps): bump nodemailer from 6.6.5 to 6.7.0 [`#2926`](https://github.com/opengovsg/FormSG/pull/2926)
- chore(deps-dev): bump @babel/core from 7.15.5 to 7.15.8 [`#2925`](https://github.com/opengovsg/FormSG/pull/2925)
- chore(deps-dev): bump @typescript-eslint/parser from 4.32.0 to 4.33.0 [`#2920`](https://github.com/opengovsg/FormSG/pull/2920)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2922`](https://github.com/opengovsg/FormSG/pull/2922)
- fix(deps): bump twilio from 3.68.0 to 3.69.0 [`#2921`](https://github.com/opengovsg/FormSG/pull/2921)
- chore(deps-dev): bump lint-staged from 11.1.2 to 11.2.3 [`#2919`](https://github.com/opengovsg/FormSG/pull/2919)
- chore(deps-dev): bump @types/node from 14.17.20 to 14.17.21 [`#2918`](https://github.com/opengovsg/FormSG/pull/2918)
- chore(deps-dev): bump core-js from 3.18.1 to 3.18.2 [`#2916`](https://github.com/opengovsg/FormSG/pull/2916)
- fix(deps): bump @sentry/integrations from 6.13.2 to 6.13.3 [`#2914`](https://github.com/opengovsg/FormSG/pull/2914)
- fix(deps): bump express-rate-limit from 5.4.0 to 5.4.1 [`#2913`](https://github.com/opengovsg/FormSG/pull/2913)
- fix(deps): bump aws-sdk from 2.999.0 to 2.1004.0 [`#2912`](https://github.com/opengovsg/FormSG/pull/2912)
- fix(deps): bump libphonenumber-js from 1.9.35 to 1.9.37 [`#2911`](https://github.com/opengovsg/FormSG/pull/2911)
- fix(deps): bump date-fns from 2.24.0 to 2.25.0 [`#2910`](https://github.com/opengovsg/FormSG/pull/2910)
- chore(deps-dev): bump eslint-plugin-jest from 24.5.0 to 25.0.1 [`#2909`](https://github.com/opengovsg/FormSG/pull/2909)
- chore(deps-dev): bump @babel/preset-env from 7.15.6 to 7.15.8 [`#2908`](https://github.com/opengovsg/FormSG/pull/2908)
- fix(deps): bump @sentry/browser from 6.13.2 to 6.13.3 [`#2907`](https://github.com/opengovsg/FormSG/pull/2907)
- chore(deps-dev): bump jest-mock-axios from 4.4.0 to 4.4.1 [`#2883`](https://github.com/opengovsg/FormSG/pull/2883)
- chore(deps-dev): bump ts-essentials from 8.1.0 to 9.0.0 [`#2904`](https://github.com/opengovsg/FormSG/pull/2904)
- fix: package.json & package-lock.json to reduce vulnerabilities [`#2905`](https://github.com/opengovsg/FormSG/pull/2905)
- fix(deps): bump zod from 3.9.4 to 3.9.8 [`#2903`](https://github.com/opengovsg/FormSG/pull/2903)
- chore(deps-dev): bump concurrently from 6.2.2 to 6.3.0 [`#2899`](https://github.com/opengovsg/FormSG/pull/2899)
- fix(deps): bump libphonenumber-js from 1.9.34 to 1.9.35 [`#2898`](https://github.com/opengovsg/FormSG/pull/2898)
- fix(deps): bump express-rate-limit from 5.3.0 to 5.4.0 [`#2897`](https://github.com/opengovsg/FormSG/pull/2897)
- fix(deps): bump aws-sdk from 2.996.0 to 2.999.0 [`#2896`](https://github.com/opengovsg/FormSG/pull/2896)
- chore(deps-dev): bump eslint-plugin-jest from 24.4.3 to 24.5.0 [`#2887`](https://github.com/opengovsg/FormSG/pull/2887)
- chore(deps-dev): bump @types/node from 14.17.19 to 14.17.20 [`#2886`](https://github.com/opengovsg/FormSG/pull/2886)
- fix(deps): bump aws-sdk from 2.995.0 to 2.996.0 [`#2879`](https://github.com/opengovsg/FormSG/pull/2879)
- chore(deps-dev): bump eslint-plugin-jest from 24.4.2 to 24.4.3 [`#2884`](https://github.com/opengovsg/FormSG/pull/2884)
- fix(deps): bump zod from 3.9.3 to 3.9.4 [`#2882`](https://github.com/opengovsg/FormSG/pull/2882)
- chore(deps-dev): bump core-js from 3.18.0 to 3.18.1 [`#2874`](https://github.com/opengovsg/FormSG/pull/2874)
- chore(deps-dev): bump concurrently from 6.2.1 to 6.2.2 [`#2881`](https://github.com/opengovsg/FormSG/pull/2881)
- chore: merge release v5.30.0 back to develop [`#2876`](https://github.com/opengovsg/FormSG/pull/2876)
- fix(deps): bump zod from 3.9.1 to 3.9.3 [`#2880`](https://github.com/opengovsg/FormSG/pull/2880)
- feat: Update form submission disabled button [`#2776`](https://github.com/opengovsg/FormSG/pull/2776)
- build: release v5.30.0 [`#2875`](https://github.com/opengovsg/FormSG/pull/2875)
- chore: bump version to 5.31.0 [`4bcd96c`](https://github.com/opengovsg/FormSG/commit/4bcd96c55cb680defe583721e5e9e2bba111e6d9)

#### [v5.30.0](https://github.com/opengovsg/FormSG/compare/v5.29.0...v5.30.0)

> 28 September 2021

- fix: constrain the mongodb objectid regex format and use match instead of exec [`#2869`](https://github.com/opengovsg/FormSG/pull/2869)
- chore(deps-dev): bump @typescript-eslint/parser from 4.31.2 to 4.32.0 [`#2870`](https://github.com/opengovsg/FormSG/pull/2870)
- fix(deps): bump fp-ts from 2.11.3 to 2.11.4 [`#2872`](https://github.com/opengovsg/FormSG/pull/2872)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2871`](https://github.com/opengovsg/FormSG/pull/2871)
- fix(deps): bump aws-sdk from 2.993.0 to 2.995.0 [`#2867`](https://github.com/opengovsg/FormSG/pull/2867)
- fix(deps): bump hot-shots from 8.5.1 to 8.5.2 [`#2868`](https://github.com/opengovsg/FormSG/pull/2868)
- fix(deps): bump zod from 3.8.2 to 3.9.1 [`#2866`](https://github.com/opengovsg/FormSG/pull/2866)
- chore(deps-dev): bump @types/node from 14.17.18 to 14.17.19 [`#2865`](https://github.com/opengovsg/FormSG/pull/2865)
- fix(deps): bump aws-sdk from 2.992.0 to 2.993.0 [`#2861`](https://github.com/opengovsg/FormSG/pull/2861)
- chore(deps-dev): bump eslint-plugin-angular from 4.0.1 to 4.1.0 [`#2860`](https://github.com/opengovsg/FormSG/pull/2860)
- fix(deps): bump nodemailer from 6.6.3 to 6.6.5 [`#2859`](https://github.com/opengovsg/FormSG/pull/2859)
- fix(deps): bump twilio from 3.67.2 to 3.68.0 [`#2858`](https://github.com/opengovsg/FormSG/pull/2858)
- chore: merge release v5.29.0 into develop [`#2851`](https://github.com/opengovsg/FormSG/pull/2851)
- build: release v5.29.0 [`#2850`](https://github.com/opengovsg/FormSG/pull/2850)
- chore(deps-dev): bump core-js from 3.17.3 to 3.18.0 [`#2840`](https://github.com/opengovsg/FormSG/pull/2840)
- chore: bump version to v5.30.0 [`d5ec39e`](https://github.com/opengovsg/FormSG/commit/d5ec39ef67ee5ab62f5137391c0b75e3102a8fd9)

#### [v5.29.0](https://github.com/opengovsg/FormSG/compare/v5.28.0...v5.29.0)

> 22 September 2021

- fix(deps): bump fp-ts from 2.11.2 to 2.11.3 [`#2847`](https://github.com/opengovsg/FormSG/pull/2847)
- chore(deps-dev): bump @types/node from 14.17.17 to 14.17.18 [`#2848`](https://github.com/opengovsg/FormSG/pull/2848)
- feat: Datadog agent integration [`#2824`](https://github.com/opengovsg/FormSG/pull/2824)
- chore(deps-dev): bump jest-localstorage-mock from 2.4.17 to 2.4.18 [`#2845`](https://github.com/opengovsg/FormSG/pull/2845)
- refactor: update NRIC validation [`#2842`](https://github.com/opengovsg/FormSG/pull/2842)
- fix(deps): bump aws-sdk from 2.991.0 to 2.992.0 [`#2846`](https://github.com/opengovsg/FormSG/pull/2846)
- fix(deps): bump @sentry/integrations from 6.12.0 to 6.13.2 [`#2844`](https://github.com/opengovsg/FormSG/pull/2844)
- fix(deps): bump @sentry/browser from 6.13.1 to 6.13.2 [`#2843`](https://github.com/opengovsg/FormSG/pull/2843)
- fix: Revert "refactor: use modern JS constructs to validate NRIC (#2785)" [`#2836`](https://github.com/opengovsg/FormSG/pull/2836)
- chore(deps-dev): bump htmlhint from 0.15.1 to 0.15.2 [`#2838`](https://github.com/opengovsg/FormSG/pull/2838)
- chore(deps-dev): bump eslint-plugin-jest from 24.4.0 to 24.4.2 [`#2837`](https://github.com/opengovsg/FormSG/pull/2837)
- chore(deps-dev): bump @typescript-eslint/parser from 4.31.1 to 4.31.2 [`#2835`](https://github.com/opengovsg/FormSG/pull/2835)
- chore(deps-dev): bump @types/jest from 27.0.1 to 27.0.2 [`#2834`](https://github.com/opengovsg/FormSG/pull/2834)
- fix(deps): bump date-fns from 2.23.0 to 2.24.0 [`#2833`](https://github.com/opengovsg/FormSG/pull/2833)
- chore(deps-dev): bump type-fest from 2.3.2 to 2.3.4 [`#2832`](https://github.com/opengovsg/FormSG/pull/2832)
- fix(deps): bump @sentry/browser from 6.12.0 to 6.13.1 [`#2831`](https://github.com/opengovsg/FormSG/pull/2831)
- chore(deps-dev): bump @types/express-request-id from 1.4.2 to 1.4.3 [`#2827`](https://github.com/opengovsg/FormSG/pull/2827)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2828`](https://github.com/opengovsg/FormSG/pull/2828)
- chore(deps-dev): bump prettier from 2.4.0 to 2.4.1 [`#2829`](https://github.com/opengovsg/FormSG/pull/2829)
- chore(deps): remove has-ansi package [`#2781`](https://github.com/opengovsg/FormSG/pull/2781)
- fix(deps): bump aws-sdk from 2.987.0 to 2.991.0 [`#2820`](https://github.com/opengovsg/FormSG/pull/2820)
- build(mergify): specify checks and include Snyk [`#2825`](https://github.com/opengovsg/FormSG/pull/2825)
- chore(deps-dev): bump @types/node from 14.17.15 to 14.17.17 [`#2821`](https://github.com/opengovsg/FormSG/pull/2821)
- fix(deps): bump libphonenumber-js from 1.9.32 to 1.9.34 [`#2810`](https://github.com/opengovsg/FormSG/pull/2810)
- refactor: use modern JS constructs to validate NRIC [`#2785`](https://github.com/opengovsg/FormSG/pull/2785)
- chore(deps-dev): bump @typescript-eslint/parser from 4.31.0 to 4.31.1 [`#2812`](https://github.com/opengovsg/FormSG/pull/2812)
- build: merge release 5.28.0 into develop [`#2804`](https://github.com/opengovsg/FormSG/pull/2804)
- build: release v5.28.0 [`#2798`](https://github.com/opengovsg/FormSG/pull/2798)
- build: release 5.27.0 [`#2751`](https://github.com/opengovsg/FormSG/pull/2751)
- build: release v5.26.0 [`#2708`](https://github.com/opengovsg/FormSG/pull/2708)
- build: release v5.25.0 [`#2661`](https://github.com/opengovsg/FormSG/pull/2661)
- build: hotfix release v5.24.1 [`#2646`](https://github.com/opengovsg/FormSG/pull/2646)
- build: Release 5.24.0 [`#2626`](https://github.com/opengovsg/FormSG/pull/2626)
- build: release v5.23.0 [`#2566`](https://github.com/opengovsg/FormSG/pull/2566)
- build: release v5.22.0 [`#2511`](https://github.com/opengovsg/FormSG/pull/2511)
- build: hotfix release v5.21.2, remove esrvcId validation when logging form logins [`#2484`](https://github.com/opengovsg/FormSG/pull/2484)
- build: hotfix release v5.21.1, update esrvcId validation [`#2470`](https://github.com/opengovsg/FormSG/pull/2470)
- build: Release 5.21.0 [`#2443`](https://github.com/opengovsg/FormSG/pull/2443)
- build: release v5.20.0 [`#2391`](https://github.com/opengovsg/FormSG/pull/2391)
- build: release v5.19.2 - fixes for SGID and MyInfo cookies [`#2372`](https://github.com/opengovsg/FormSG/pull/2372)
- build: Release 5.19.1 [`#2342`](https://github.com/opengovsg/FormSG/pull/2342)
- build: Release 5.19.0 [`#2310`](https://github.com/opengovsg/FormSG/pull/2310)
- build: release v5.18.0 [`#2282`](https://github.com/opengovsg/FormSG/pull/2282)
- build: release v5.17.0 [`#2249`](https://github.com/opengovsg/FormSG/pull/2249)
- build: release 5.16.0 [`#2229`](https://github.com/opengovsg/FormSG/pull/2229)
- build: release v5.15.0 - webhook attachments [`#2176`](https://github.com/opengovsg/FormSG/pull/2176)
- build: hotfix v5.14.1 - allow read key in permissionList when updating collaborators [`#2178`](https://github.com/opengovsg/FormSG/pull/2178)
- build: release v5.14.0 [`#2167`](https://github.com/opengovsg/FormSG/pull/2167)
- build: release v5.13.1 - increase OTP expiry to 30 minutes [`#2142`](https://github.com/opengovsg/FormSG/pull/2142)
- build: release v5.13.0 [`#2099`](https://github.com/opengovsg/FormSG/pull/2099)
- build: release v5.12.1 - hotfix to block RP and SP student domains [`#2047`](https://github.com/opengovsg/FormSG/pull/2047)
- build: release v5.12.0 [`#2041`](https://github.com/opengovsg/FormSG/pull/2041)
- build: release v5.11.0 [`#1965`](https://github.com/opengovsg/FormSG/pull/1965)
- build: hotfix release v5.10.1 [`#1896`](https://github.com/opengovsg/FormSG/pull/1896)
- build: Release v5.10.0 [`#1856`](https://github.com/opengovsg/FormSG/pull/1856)
- build: release v5.9.0 [`#1783`](https://github.com/opengovsg/FormSG/pull/1783)
- build: release v5.8.0 [`#1737`](https://github.com/opengovsg/FormSG/pull/1737)
- build: hotfix release v5.7.1 [`#1706`](https://github.com/opengovsg/FormSG/pull/1706)
- build: release 5.7.0 [`#1680`](https://github.com/opengovsg/FormSG/pull/1680)
- build: hotfix release v5.6.1 [`#1634`](https://github.com/opengovsg/FormSG/pull/1634)
- build: release v5.6.0 [`#1630`](https://github.com/opengovsg/FormSG/pull/1630)
- build: Release v5.5.1 [`#1603`](https://github.com/opengovsg/FormSG/pull/1603)
- build: Release 5.5.0 [`#1565`](https://github.com/opengovsg/FormSG/pull/1565)
- build: release 5.4.1 - server to respond with status code if storage mode form is archived [`#1541`](https://github.com/opengovsg/FormSG/pull/1541)
- chore: bump version to 5.29.0 [`247f458`](https://github.com/opengovsg/FormSG/commit/247f45830de811e736f03ba700c044f8e8ee000b)

#### [v5.28.0](https://github.com/opengovsg/FormSG/compare/v5.27.0...v5.28.0)

> 14 September 2021

- fix(deps): bump fp-ts from 2.11.1 to 2.11.2 [`#2796`](https://github.com/opengovsg/FormSG/pull/2796)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2795`](https://github.com/opengovsg/FormSG/pull/2795)
- feat: Add 4MB attachment support [`#2777`](https://github.com/opengovsg/FormSG/pull/2777)
- fix(deps): bump twilio from 3.67.1 to 3.67.2 [`#2772`](https://github.com/opengovsg/FormSG/pull/2772)
- chore(deps-dev): bump type-fest from 2.2.0 to 2.3.2 [`#2783`](https://github.com/opengovsg/FormSG/pull/2783)
- fix(deps): bump libphonenumber-js from 1.9.27 to 1.9.32 [`#2782`](https://github.com/opengovsg/FormSG/pull/2782)
- chore(deps-dev): bump @babel/preset-env from 7.15.4 to 7.15.6 [`#2780`](https://github.com/opengovsg/FormSG/pull/2780)
- chore(deps-dev): bump typescript from 4.4.2 to 4.4.3 [`#2779`](https://github.com/opengovsg/FormSG/pull/2779)
- fix(deps): bump aws-sdk from 2.985.0 to 2.987.0 [`#2778`](https://github.com/opengovsg/FormSG/pull/2778)
- fix(otp): Ensure uniform distribution of digits [`#2775`](https://github.com/opengovsg/FormSG/pull/2775)
- fix(deps): bump libphonenumber-js from 1.9.26 to 1.9.27 [`#2774`](https://github.com/opengovsg/FormSG/pull/2774)
- fix(deps): bump aws-sdk from 2.984.0 to 2.985.0 [`#2773`](https://github.com/opengovsg/FormSG/pull/2773)
- chore(deps-dev): bump prettier from 2.3.2 to 2.4.0 [`#2771`](https://github.com/opengovsg/FormSG/pull/2771)
- chore(deps-dev): bump core-js from 3.17.2 to 3.17.3 [`#2770`](https://github.com/opengovsg/FormSG/pull/2770)
- fix(deps): bump aws-sdk from 2.983.0 to 2.984.0 [`#2763`](https://github.com/opengovsg/FormSG/pull/2763)
- chore(deps-dev): bump @types/compression from 1.7.1 to 1.7.2 [`#2760`](https://github.com/opengovsg/FormSG/pull/2760)
- chore(deps-dev): bump @types/node from 14.17.14 to 14.17.15 [`#2758`](https://github.com/opengovsg/FormSG/pull/2758)
- chore(deps): Update winston-cloudwatch [`#2726`](https://github.com/opengovsg/FormSG/pull/2726)
- fix: upgrade zod from 3.7.1 to 3.7.2 [`#2737`](https://github.com/opengovsg/FormSG/pull/2737)
- build: merge release 5.27.0 into develop [`#2757`](https://github.com/opengovsg/FormSG/pull/2757)
- fix(radio): Remove unnecessary nbsp from option text [`#2736`](https://github.com/opengovsg/FormSG/pull/2736)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2752`](https://github.com/opengovsg/FormSG/pull/2752)
- fix(deps): bump axios from 0.21.2 to 0.21.4 [`#2756`](https://github.com/opengovsg/FormSG/pull/2756)
- fix(deps): bump web-streams-polyfill from 3.1.0 to 3.1.1 [`#2755`](https://github.com/opengovsg/FormSG/pull/2755)
- chore(deps-dev): bump @typescript-eslint/parser from 4.30.0 to 4.31.0 [`#2754`](https://github.com/opengovsg/FormSG/pull/2754)
- chore(deps-dev): bump ngrok from 4.1.0 to 4.2.2 [`#2753`](https://github.com/opengovsg/FormSG/pull/2753)
- chore: bump version to 5.28.0 [`59fe066`](https://github.com/opengovsg/FormSG/commit/59fe0663df7fb3c8ffad0d5a174ee4856996763b)

#### [v5.27.0](https://github.com/opengovsg/FormSG/compare/v5.26.0...v5.27.0)

> 6 September 2021

- fix(deps): bump libphonenumber-js from 1.9.25 to 1.9.26 [`#2741`](https://github.com/opengovsg/FormSG/pull/2741)
- fix(deps): bump @babel/runtime from 7.15.3 to 7.15.4 [`#2746`](https://github.com/opengovsg/FormSG/pull/2746)
- chore(deps-dev): bump @babel/core from 7.15.0 to 7.15.5 [`#2749`](https://github.com/opengovsg/FormSG/pull/2749)
- chore(deps-dev): bump csv-parse from 4.16.2 to 4.16.3 [`#2743`](https://github.com/opengovsg/FormSG/pull/2743)
- chore(deps-dev): bump core-js from 3.17.1 to 3.17.2 [`#2748`](https://github.com/opengovsg/FormSG/pull/2748)
- chore(deps-dev): bump type-fest from 2.1.0 to 2.2.0 [`#2747`](https://github.com/opengovsg/FormSG/pull/2747)
- chore(deps-dev): bump @babel/preset-env from 7.15.0 to 7.15.4 [`#2745`](https://github.com/opengovsg/FormSG/pull/2745)
- fix(deps): bump axios from 0.21.1 to 0.21.2 [`#2744`](https://github.com/opengovsg/FormSG/pull/2744)
- fix(deps): bump aws-sdk from 2.981.0 to 2.983.0 [`#2742`](https://github.com/opengovsg/FormSG/pull/2742)
- fix(deps): bump zod from 3.8.1 to 3.8.2 [`#2740`](https://github.com/opengovsg/FormSG/pull/2740)
- chore(deps-dev): bump core-js from 3.16.4 to 3.17.1 [`#2734`](https://github.com/opengovsg/FormSG/pull/2734)
- fix(deps): bump angular-translate-loader-partial from 2.18.4 to 2.19.0 [`#2733`](https://github.com/opengovsg/FormSG/pull/2733)
- fix(deps): bump aws-sdk from 2.980.0 to 2.981.0 [`#2731`](https://github.com/opengovsg/FormSG/pull/2731)
- fix(deps): bump angular-translate from 2.18.4 to 2.19.0 [`#2730`](https://github.com/opengovsg/FormSG/pull/2730)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.10 to 1.4.11 [`#2727`](https://github.com/opengovsg/FormSG/pull/2727)
- chore(deps-dev): bump eslint-plugin-prettier from 3.4.1 to 4.0.0 [`#2719`](https://github.com/opengovsg/FormSG/pull/2719)
- fix(deps): bump aws-sdk from 2.979.0 to 2.980.0 [`#2724`](https://github.com/opengovsg/FormSG/pull/2724)
- fix(deps): bump @sentry/integrations from 6.11.0 to 6.12.0 [`#2721`](https://github.com/opengovsg/FormSG/pull/2721)
- fix(deps): bump @sentry/browser from 6.11.0 to 6.12.0 [`#2723`](https://github.com/opengovsg/FormSG/pull/2723)
- chore(deps-dev): bump @types/node from 14.17.12 to 14.17.14 [`#2722`](https://github.com/opengovsg/FormSG/pull/2722)
- fix(deps): bump aws-sdk from 2.978.0 to 2.979.0 [`#2717`](https://github.com/opengovsg/FormSG/pull/2717)
- chore: merge release v5.26.0 back to develop [`#2711`](https://github.com/opengovsg/FormSG/pull/2711)
- chore: bump version to 5.27.0 [`ffb85d2`](https://github.com/opengovsg/FormSG/commit/ffb85d2ff0d902baac9b497d66c520f4c4f7e018)

#### [v5.26.0](https://github.com/opengovsg/FormSG/compare/v5.25.0...v5.26.0)

> 31 August 2021

- fix: only check for sms quota on verified mobile field OTP verifications instead of all verified fields [`#2710`](https://github.com/opengovsg/FormSG/pull/2710)
- fix: Add 10 MB max length checks to form field editor [`#2584`](https://github.com/opengovsg/FormSG/pull/2584)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2706`](https://github.com/opengovsg/FormSG/pull/2706)
- chore(deps-dev): bump @typescript-eslint/parser from 4.29.3 to 4.30.0 [`#2707`](https://github.com/opengovsg/FormSG/pull/2707)
- fix: Email domain validation should be case-insensitive [`#2682`](https://github.com/opengovsg/FormSG/pull/2682)
- fix: upgrade jszip from 3.7.0 to 3.7.1 [`#2692`](https://github.com/opengovsg/FormSG/pull/2692)
- fix: upgrade type-fest from 1.3.0 to 1.4.0 [`#2691`](https://github.com/opengovsg/FormSG/pull/2691)
- fix(deps): bump sqs-consumer from 5.5.0 to 5.6.0 [`#2686`](https://github.com/opengovsg/FormSG/pull/2686)
- chore(deps-dev): bump @types/node from 14.17.11 to 14.17.12 [`#2685`](https://github.com/opengovsg/FormSG/pull/2685)
- chore(deps-dev): bump core-js from 3.16.3 to 3.16.4 [`#2700`](https://github.com/opengovsg/FormSG/pull/2700)
- fix(deps): bump express-winston from 4.1.0 to 4.2.0 [`#2702`](https://github.com/opengovsg/FormSG/pull/2702)
- chore(deps-dev): bump typescript from 4.3.5 to 4.4.2 [`#2701`](https://github.com/opengovsg/FormSG/pull/2701)
- fix(deps): bump aws-sdk from 2.976.0 to 2.978.0 [`#2699`](https://github.com/opengovsg/FormSG/pull/2699)
- chore(deps-dev): bump @opengovsg/mockpass from 2.7.7 to 2.7.8 [`#2697`](https://github.com/opengovsg/FormSG/pull/2697)
- chore(deps-dev): bump ts-essentials from 8.0.0 to 8.1.0 [`#2698`](https://github.com/opengovsg/FormSG/pull/2698)
- chore(deps-dev): bump csv-parse from 4.16.0 to 4.16.2 [`#2696`](https://github.com/opengovsg/FormSG/pull/2696)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.9 to 1.4.10 [`#2694`](https://github.com/opengovsg/FormSG/pull/2694)
- fix(deps): bump twilio from 3.67.0 to 3.67.1 [`#2690`](https://github.com/opengovsg/FormSG/pull/2690)
- fix(deps): bump libphonenumber-js from 1.9.24 to 1.9.25 [`#2689`](https://github.com/opengovsg/FormSG/pull/2689)
- fix(deps): bump aws-sdk from 2.974.0 to 2.976.0 [`#2688`](https://github.com/opengovsg/FormSG/pull/2688)
- feat: clean up all naming discrepancies between shared and backend types [`#2527`](https://github.com/opengovsg/FormSG/pull/2527)
- chore(deps-dev): bump core-js from 3.16.2 to 3.16.3 [`#2681`](https://github.com/opengovsg/FormSG/pull/2681)
- chore(deps-dev): bump husky from 7.0.1 to 7.0.2 [`#2679`](https://github.com/opengovsg/FormSG/pull/2679)
- fix(deps): bump spark-md5 from 3.0.1 to 3.0.2 [`#2678`](https://github.com/opengovsg/FormSG/pull/2678)
- chore(deps-dev): bump eslint-plugin-import from 2.24.1 to 2.24.2 [`#2676`](https://github.com/opengovsg/FormSG/pull/2676)
- fix(deps): bump aws-sdk from 2.973.0 to 2.974.0 [`#2671`](https://github.com/opengovsg/FormSG/pull/2671)
- chore(deps-dev): bump jest-localstorage-mock from 2.4.16 to 2.4.17 [`#2672`](https://github.com/opengovsg/FormSG/pull/2672)
- chore(deps-dev): bump @types/opossum from 4.1.2 to 6.2.0 [`#2670`](https://github.com/opengovsg/FormSG/pull/2670)
- fix(deps): bump opossum from 6.2.0 to 6.2.1 [`#2674`](https://github.com/opengovsg/FormSG/pull/2674)
- chore(deps-dev): bump @typescript-eslint/parser from 4.29.2 to 4.29.3 [`#2673`](https://github.com/opengovsg/FormSG/pull/2673)
- fix: upgrade mongoose from 5.13.4 to 5.13.5 [`#2664`](https://github.com/opengovsg/FormSG/pull/2664)
- chore: merge v5.25.0 into develop [`#2667`](https://github.com/opengovsg/FormSG/pull/2667)
- fix: upgrade zod from 3.6.1 to 3.7.1 [`#2662`](https://github.com/opengovsg/FormSG/pull/2662)
- fix: upgrade type-fest from 1.2.3 to 1.3.0 [`#2663`](https://github.com/opengovsg/FormSG/pull/2663)
- chore: bump version to v5.26.0 [`cdf7e1b`](https://github.com/opengovsg/FormSG/commit/cdf7e1b13f641a278489f89792e51eb7639d2a39)

#### [v5.25.0](https://github.com/opengovsg/FormSG/compare/v5.24.1...v5.25.0)

> 24 August 2021

- fix(deps): bump zod from 3.7.3 to 3.8.1 [`#2660`](https://github.com/opengovsg/FormSG/pull/2660)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2659`](https://github.com/opengovsg/FormSG/pull/2659)
- chore(deps-dev): bump type-fest from 2.0.0 to 2.1.0 [`#2658`](https://github.com/opengovsg/FormSG/pull/2658)
- fix: upgrade mongoose from 5.13.3 to 5.13.4 [`#2636`](https://github.com/opengovsg/FormSG/pull/2636)
- chore(deps-dev): bump ts-node from 10.2.0 to 10.2.1 [`#2643`](https://github.com/opengovsg/FormSG/pull/2643)
- fix: upgrade type-fest from 1.2.1 to 1.2.3 [`#2645`](https://github.com/opengovsg/FormSG/pull/2645)
- fix: upgrade zod from 3.5.1 to 3.6.1 [`#2656`](https://github.com/opengovsg/FormSG/pull/2656)
- fix(deps): bump zod from 3.7.2 to 3.7.3 [`#2655`](https://github.com/opengovsg/FormSG/pull/2655)
- chore(deps-dev): bump eslint-plugin-import from 2.24.0 to 2.24.1 [`#2654`](https://github.com/opengovsg/FormSG/pull/2654)
- chore(deps-dev): bump eslint-plugin-prettier from 3.4.0 to 3.4.1 [`#2653`](https://github.com/opengovsg/FormSG/pull/2653)
- chore(deps-dev): bump @types/node from 14.17.10 to 14.17.11 [`#2652`](https://github.com/opengovsg/FormSG/pull/2652)
- fix(deps): bump aws-sdk from 2.971.0 to 2.973.0 [`#2651`](https://github.com/opengovsg/FormSG/pull/2651)
- fix(deps): bump libphonenumber-js from 1.9.23 to 1.9.24 [`#2650`](https://github.com/opengovsg/FormSG/pull/2650)
- build: merge release 5.24.1 into develop [`#2647`](https://github.com/opengovsg/FormSG/pull/2647)
- chore(deps-dev): bump @types/node from 14.17.9 to 14.17.10 [`#2644`](https://github.com/opengovsg/FormSG/pull/2644)
- fix(deps): bump aws-sdk from 2.970.0 to 2.971.0 [`#2642`](https://github.com/opengovsg/FormSG/pull/2642)
- build: merge release 5.24.0 into develop [`#2637`](https://github.com/opengovsg/FormSG/pull/2637)
- chore: bump version to 5.25.0 [`dc40702`](https://github.com/opengovsg/FormSG/commit/dc40702b4d8addf3e74677ee8b72c59a5bd3208e)

#### [v5.24.1](https://github.com/opengovsg/FormSG/compare/v5.24.0...v5.24.1)

> 20 August 2021

- feat: shouldGenerateMobileOtp should only check if field is verifiable [`0a1c19a`](https://github.com/opengovsg/FormSG/commit/0a1c19ae85e381009796bbb973e9e05b0e5ac08f)
- chore: bump version to 5.24.1 [`d350a26`](https://github.com/opengovsg/FormSG/commit/d350a26487c82adb4df7a459d9bf9985e8c1a79a)

#### [v5.24.0](https://github.com/opengovsg/FormSG/compare/v5.23.0...v5.24.0)

> 19 August 2021

- fix: prevents otp request when limit exceeded [`#2630`](https://github.com/opengovsg/FormSG/pull/2630)
- chore(deps-dev): bump supertest from 6.1.5 to 6.1.6 [`#2635`](https://github.com/opengovsg/FormSG/pull/2635)
- fix(deps): bump aws-sdk from 2.969.0 to 2.970.0 [`#2634`](https://github.com/opengovsg/FormSG/pull/2634)
- chore(deps-dev): bump @types/ejs from 3.0.7 to 3.1.0 [`#2633`](https://github.com/opengovsg/FormSG/pull/2633)
- fix(MailService): correct type, pass in original form admin as param [`#2629`](https://github.com/opengovsg/FormSG/pull/2629)
- chore(deps-dev): bump core-js from 3.16.1 to 3.16.2 [`#2625`](https://github.com/opengovsg/FormSG/pull/2625)
- fix(deps): bump aws-sdk from 2.968.0 to 2.969.0 [`#2624`](https://github.com/opengovsg/FormSG/pull/2624)
- fix: disable eserviceid check modal for sgid forms [`#2593`](https://github.com/opengovsg/FormSG/pull/2593)
- chore(deps-dev): bump ts-essentials from 7.0.3 to 8.0.0 [`#2598`](https://github.com/opengovsg/FormSG/pull/2598)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2597`](https://github.com/opengovsg/FormSG/pull/2597)
- chore(deps-dev): bump @typescript-eslint/parser from 4.29.1 to 4.29.2 [`#2595`](https://github.com/opengovsg/FormSG/pull/2595)
- fix(configure-mobile.client): updated counts to not be shown when form onboarded [`#2585`](https://github.com/opengovsg/FormSG/pull/2585)
- fix(verification): prevents otp request when limit exceeded [`#2586`](https://github.com/opengovsg/FormSG/pull/2586)
- feat(sms-limiting): changes for mail/modal [`#2565`](https://github.com/opengovsg/FormSG/pull/2565)
- fix: upgrade date-fns from 2.22.1 to 2.23.0 [`#2587`](https://github.com/opengovsg/FormSG/pull/2587)
- chore: freeze test-cafe package version to 1.15.1 [`#2592`](https://github.com/opengovsg/FormSG/pull/2592)
- chore(deps-dev): bump axios-mock-adapter from 1.19.0 to 1.20.0 [`#2591`](https://github.com/opengovsg/FormSG/pull/2591)
- fix(deps): bump aws-sdk from 2.966.0 to 2.968.0 [`#2590`](https://github.com/opengovsg/FormSG/pull/2590)
- chore(deps-dev): bump @types/jest from 27.0.0 to 27.0.1 [`#2589`](https://github.com/opengovsg/FormSG/pull/2589)
- fix(deps): bump zod from 3.7.1 to 3.7.2 [`#2588`](https://github.com/opengovsg/FormSG/pull/2588)
- fix(deps): bump twilio from 3.66.1 to 3.67.0 [`#2582`](https://github.com/opengovsg/FormSG/pull/2582)
- chore(deps-dev): bump jest-localstorage-mock from 2.4.14 to 2.4.16 [`#2581`](https://github.com/opengovsg/FormSG/pull/2581)
- fix(deps): bump aws-sdk from 2.965.0 to 2.966.0 [`#2580`](https://github.com/opengovsg/FormSG/pull/2580)
- chore(deps-dev): bump @types/jest from 26.0.24 to 27.0.0 [`#2573`](https://github.com/opengovsg/FormSG/pull/2573)
- chore(deps-dev): bump testcafe from 1.15.1 to 1.15.2 [`#2572`](https://github.com/opengovsg/FormSG/pull/2572)
- chore(deps-dev): bump supertest from 6.1.4 to 6.1.5 [`#2571`](https://github.com/opengovsg/FormSG/pull/2571)
- fix(deps): bump aws-sdk from 2.964.0 to 2.965.0 [`#2570`](https://github.com/opengovsg/FormSG/pull/2570)
- fix(deps): bump @babel/runtime from 7.14.8 to 7.15.3 [`#2569`](https://github.com/opengovsg/FormSG/pull/2569)
- chore: merge release v5.23.0 back to develop [`#2567`](https://github.com/opengovsg/FormSG/pull/2567)
- chore: bump version to 5.24.0 [`71de2be`](https://github.com/opengovsg/FormSG/commit/71de2bec3567dba023303e4a4ac61a304cfc5764)

#### [v5.23.0](https://github.com/opengovsg/FormSG/compare/v5.22.0...v5.23.0)

> 11 August 2021

- feat: sms limiting [`#2504`](https://github.com/opengovsg/FormSG/pull/2504)
- fix: update response limit error message for storage mode submissions [`#2448`](https://github.com/opengovsg/FormSG/pull/2448)
- fix(deps): bump aws-sdk from 2.963.0 to 2.964.0 [`#2563`](https://github.com/opengovsg/FormSG/pull/2563)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2562`](https://github.com/opengovsg/FormSG/pull/2562)
- chore: Move file-loader to dev-dependencies [`#2556`](https://github.com/opengovsg/FormSG/pull/2556)
- feat: remove frontend code to delete spcp cookie [`#2551`](https://github.com/opengovsg/FormSG/pull/2551)
- fix: upgrade mongoose from 5.13.2 to 5.13.3 [`#2542`](https://github.com/opengovsg/FormSG/pull/2542)
- chore(deps-dev): bump type-fest from 1.4.0 to 2.0.0 [`#2543`](https://github.com/opengovsg/FormSG/pull/2543)
- chore(deps-dev): bump @typescript-eslint/parser from 4.29.0 to 4.29.1 [`#2555`](https://github.com/opengovsg/FormSG/pull/2555)
- chore(deps-dev): bump core-js from 3.16.0 to 3.16.1 [`#2554`](https://github.com/opengovsg/FormSG/pull/2554)
- chore(deps-dev): bump eslint-plugin-import from 2.23.4 to 2.24.0 [`#2553`](https://github.com/opengovsg/FormSG/pull/2553)
- chore(deps-dev): bump ts-node from 10.1.0 to 10.2.0 [`#2552`](https://github.com/opengovsg/FormSG/pull/2552)
- fix(deps): bump @sentry/integrations from 6.10.0 to 6.11.0 [`#2550`](https://github.com/opengovsg/FormSG/pull/2550)
- fix(deps): bump jszip from 3.7.0 to 3.7.1 [`#2549`](https://github.com/opengovsg/FormSG/pull/2549)
- fix(deps): bump @sentry/browser from 6.10.0 to 6.11.0 [`#2546`](https://github.com/opengovsg/FormSG/pull/2546)
- chore(deps-dev): bump concurrently from 6.2.0 to 6.2.1 [`#2548`](https://github.com/opengovsg/FormSG/pull/2548)
- fix(deps): bump aws-sdk from 2.961.0 to 2.963.0 [`#2547`](https://github.com/opengovsg/FormSG/pull/2547)
- chore(deps-dev): bump lint-staged from 11.1.1 to 11.1.2 [`#2545`](https://github.com/opengovsg/FormSG/pull/2545)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.8 to 1.4.9 [`#2544`](https://github.com/opengovsg/FormSG/pull/2544)
- chore(deps-dev): bump @babel/preset-env from 7.14.9 to 7.15.0 [`#2537`](https://github.com/opengovsg/FormSG/pull/2537)
- chore(deps-dev): bump @babel/core from 7.14.8 to 7.15.0 [`#2536`](https://github.com/opengovsg/FormSG/pull/2536)
- chore(deps-dev): bump type-fest from 1.3.0 to 1.4.0 [`#2538`](https://github.com/opengovsg/FormSG/pull/2538)
- fix(deps): bump aws-sdk from 2.960.0 to 2.961.0 [`#2535`](https://github.com/opengovsg/FormSG/pull/2535)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#2534`](https://github.com/opengovsg/FormSG/pull/2534)
- chore: update bcrypt dependencies in package-lock [`#2530`](https://github.com/opengovsg/FormSG/pull/2530)
- chore(deps-dev): bump @types/node from 14.17.7 to 14.17.9 [`#2529`](https://github.com/opengovsg/FormSG/pull/2529)
- fix(deps): bump aws-sdk from 2.959.0 to 2.960.0 [`#2528`](https://github.com/opengovsg/FormSG/pull/2528)
- ref: migrate public-facing submission types to shared folder [`#2509`](https://github.com/opengovsg/FormSG/pull/2509)
- feat: loosen esrvcId validation to only restrict whitespace [`#2521`](https://github.com/opengovsg/FormSG/pull/2521)
- feat: move most of src/shared to root shared folder [`#2519`](https://github.com/opengovsg/FormSG/pull/2519)
- refactor: move src/types/api/auth to shared/types/form/form_auth [`#2510`](https://github.com/opengovsg/FormSG/pull/2510)
- chore(deps-dev): bump @typescript-eslint/parser from 4.28.5 to 4.29.0 [`#2524`](https://github.com/opengovsg/FormSG/pull/2524)
- fix(deps): bump aws-sdk from 2.958.0 to 2.959.0 [`#2523`](https://github.com/opengovsg/FormSG/pull/2523)
- chore: merge v5.22.0 into develop [`#2513`](https://github.com/opengovsg/FormSG/pull/2513)
- chore: bump version to v5.23.0 [`2173aac`](https://github.com/opengovsg/FormSG/commit/2173aaccf6868cd23127c2a64f7c8d10f57b5398)

#### [v5.22.0](https://github.com/opengovsg/FormSG/compare/v5.21.2...v5.22.0)

> 3 August 2021

- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2508`](https://github.com/opengovsg/FormSG/pull/2508)
- chore(deps-dev): bump @opengovsg/mockpass from 2.7.6 to 2.7.7 [`#2507`](https://github.com/opengovsg/FormSG/pull/2507)
- fix(deps): bump zod from 3.6.1 to 3.7.1 [`#2506`](https://github.com/opengovsg/FormSG/pull/2506)
- fix(deps): bump libphonenumber-js from 1.9.22 to 1.9.23 [`#2505`](https://github.com/opengovsg/FormSG/pull/2505)
- feat(sms-limiting): db dependencies [`#2503`](https://github.com/opengovsg/FormSG/pull/2503)
- chore: remove express-device [`#2498`](https://github.com/opengovsg/FormSG/pull/2498)
- feat(shared-types): move billing related types to shared folder [`#2400`](https://github.com/opengovsg/FormSG/pull/2400)
- fix(login): show Joi validation error correctly [`#2499`](https://github.com/opengovsg/FormSG/pull/2499)
- feat(shared-types): relocate (admin-related) Submission types to new shared folder [`#2399`](https://github.com/opengovsg/FormSG/pull/2399)
- fix(deps): bump aws-sdk from 2.956.0 to 2.958.0 [`#2497`](https://github.com/opengovsg/FormSG/pull/2497)
- chore(deps-dev): bump core-js from 3.15.2 to 3.16.0 [`#2493`](https://github.com/opengovsg/FormSG/pull/2493)
- chore(deps-dev): bump type-fest from 1.2.3 to 1.3.0 [`#2496`](https://github.com/opengovsg/FormSG/pull/2496)
- chore(deps-dev): bump ts-essentials from 7.0.2 to 7.0.3 [`#2495`](https://github.com/opengovsg/FormSG/pull/2495)
- chore(deps-dev): bump eslint from 7.31.0 to 7.32.0 [`#2494`](https://github.com/opengovsg/FormSG/pull/2494)
- chore(deps-dev): bump @types/node from 14.17.6 to 14.17.7 [`#2492`](https://github.com/opengovsg/FormSG/pull/2492)
- chore(deps-dev): bump @babel/preset-env from 7.14.8 to 7.14.9 [`#2491`](https://github.com/opengovsg/FormSG/pull/2491)
- fix(deps): bump zod from 3.5.1 to 3.6.1 [`#2490`](https://github.com/opengovsg/FormSG/pull/2490)
- chore: merge hotfix release v5.21.2 back to develop [`#2486`](https://github.com/opengovsg/FormSG/pull/2486)
- fix: upgrade zod from 3.3.4 to 3.5.1 [`#2476`](https://github.com/opengovsg/FormSG/pull/2476)
- fix(deps): bump aws-sdk from 2.955.0 to 2.956.0 [`#2474`](https://github.com/opengovsg/FormSG/pull/2474)
- chore(deps-dev): bump type-fest from 1.2.2 to 1.2.3 [`#2473`](https://github.com/opengovsg/FormSG/pull/2473)
- fix(SGID): disallow SGID authentication in storage mode [`#2468`](https://github.com/opengovsg/FormSG/pull/2468)
- fix(snyk): Fix vulnerability in Twilio [`#2469`](https://github.com/opengovsg/FormSG/pull/2469)
- chore: merge hotfix release v5.21.1 back into develop [`#2472`](https://github.com/opengovsg/FormSG/pull/2472)
- fix(types): Fix express session types based on latest definitions [`#2463`](https://github.com/opengovsg/FormSG/pull/2463)
- feat: add MYINFO_BANNER_CONTENT env var for bannering myinfo forms [`#2457`](https://github.com/opengovsg/FormSG/pull/2457)
- fix(deps): bump aws-sdk from 2.954.0 to 2.955.0 [`#2461`](https://github.com/opengovsg/FormSG/pull/2461)
- chore(deps-dev): bump @opengovsg/mockpass from 2.7.4 to 2.7.6 [`#2460`](https://github.com/opengovsg/FormSG/pull/2460)
- chore(deps-dev): bump testcafe from 1.15.0 to 1.15.1 [`#2459`](https://github.com/opengovsg/FormSG/pull/2459)
- fix(deps): bump fp-ts from 2.11.0 to 2.11.1 [`#2458`](https://github.com/opengovsg/FormSG/pull/2458)
- fix: upgrade sortablejs from 1.13.0 to 1.14.0 [`#2456`](https://github.com/opengovsg/FormSG/pull/2456)
- feat(client): add EncryptionService to validate encrypt submission responses [`#2436`](https://github.com/opengovsg/FormSG/pull/2436)
- fix(deps): bump aws-sdk from 2.953.0 to 2.954.0 [`#2451`](https://github.com/opengovsg/FormSG/pull/2451)
- build: merge 5.21.0 into develop [`#2445`](https://github.com/opengovsg/FormSG/pull/2445)
- feat(shared-types): move core, FormFeedback related types to root shared folder [`#2394`](https://github.com/opengovsg/FormSG/pull/2394)
- ref: remove backend package dependencies from Form (sub-)types and move to shared dir [`#2385`](https://github.com/opengovsg/FormSG/pull/2385)
- chore: add postinstall script to install /shared modules [`#2438`](https://github.com/opengovsg/FormSG/pull/2438)
- chore: bump version to 5.22.0 [`d7616cc`](https://github.com/opengovsg/FormSG/commit/d7616cc9066a4bfb8dfea655ad3e7e3546e9d8d1)

#### [v5.21.2](https://github.com/opengovsg/FormSG/compare/v5.21.1...v5.21.2)

> 30 July 2021

- feat: remove validation when logging esrvcId to login collection [`90a0fb0`](https://github.com/opengovsg/FormSG/commit/90a0fb04c450607c5e246c153583844bfe6d42dc)
- chore: bump version to v5.21.2 [`7c87b10`](https://github.com/opengovsg/FormSG/commit/7c87b106400c1fbd197fe503cfa716a0b169f8c0)

#### [v5.21.1](https://github.com/opengovsg/FormSG/compare/v5.21.0...v5.21.1)

> 29 July 2021

- chore: bump version to v5.21.1 [`139cd93`](https://github.com/opengovsg/FormSG/commit/139cd931e96e92ba5c267dbd8a62124ac058acfe)
- fix: allow underscores in form esrvcId validation [`1e7f725`](https://github.com/opengovsg/FormSG/commit/1e7f7250de8621506b916d7b54bde6ab27a225f1)

#### [v5.21.0](https://github.com/opengovsg/FormSG/compare/v5.20.0...v5.21.0)

> 29 July 2021

- chore(deps-dev): bump @typescript-eslint/parser from 4.28.4 to 4.28.5 [`#2442`](https://github.com/opengovsg/FormSG/pull/2442)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2441`](https://github.com/opengovsg/FormSG/pull/2441)
- fix(deps): bump fp-ts from 2.10.5 to 2.11.0 [`#2440`](https://github.com/opengovsg/FormSG/pull/2440)
- chore(deps-dev): bump ngrok from 4.0.1 to 4.1.0 [`#2439`](https://github.com/opengovsg/FormSG/pull/2439)
- refactor: add adaptor layer and refactor getVisibleFieldIds and getLogicUnitPreventSubmit callers [`#2435`](https://github.com/opengovsg/FormSG/pull/2435)
- feat(shared-types): extract analytics types to root shared folder [`#2401`](https://github.com/opengovsg/FormSG/pull/2401)
- ref(shared-types-refactor): move form field types to root shared folder [`#2355`](https://github.com/opengovsg/FormSG/pull/2355)
- fix: package.json & package-lock.json to reduce vulnerabilities [`#2412`](https://github.com/opengovsg/FormSG/pull/2412)
- fix(deps): bump jszip from 3.6.0 to 3.7.0 [`#2434`](https://github.com/opengovsg/FormSG/pull/2434)
- fix(deps): bump aws-sdk from 2.951.0 to 2.953.0 [`#2433`](https://github.com/opengovsg/FormSG/pull/2433)
- fix(deps): bump date-fns from 2.22.1 to 2.23.0 [`#2431`](https://github.com/opengovsg/FormSG/pull/2431)
- chore(deps-dev): bump @types/node from 14.17.5 to 14.17.6 [`#2430`](https://github.com/opengovsg/FormSG/pull/2430)
- chore(deps-dev): bump lint-staged from 11.1.0 to 11.1.1 [`#2429`](https://github.com/opengovsg/FormSG/pull/2429)
- chore(deps-dev): bump lint-staged from 11.0.1 to 11.1.0 [`#2428`](https://github.com/opengovsg/FormSG/pull/2428)
- fix(deps): bump web-streams-polyfill from 3.0.3 to 3.1.0 [`#2427`](https://github.com/opengovsg/FormSG/pull/2427)
- fix(deps): bump aws-sdk from 2.950.0 to 2.951.0 [`#2426`](https://github.com/opengovsg/FormSG/pull/2426)
- fix(deps): bump @sentry/integrations from 6.9.0 to 6.10.0 [`#2425`](https://github.com/opengovsg/FormSG/pull/2425)
- chore(deps-dev): bump eslint-plugin-jest from 24.3.7 to 24.4.0 [`#2424`](https://github.com/opengovsg/FormSG/pull/2424)
- fix(deps): bump @sentry/browser from 6.9.0 to 6.10.0 [`#2423`](https://github.com/opengovsg/FormSG/pull/2423)
- chore(deps-dev): bump eslint-plugin-jest from 24.3.6 to 24.3.7 [`#2422`](https://github.com/opengovsg/FormSG/pull/2422)
- fix(deps): bump @babel/runtime from 7.14.6 to 7.14.8 [`#2421`](https://github.com/opengovsg/FormSG/pull/2421)
- chore(deps-dev): bump supertest from 6.1.3 to 6.1.4 [`#2419`](https://github.com/opengovsg/FormSG/pull/2419)
- fix(deps): bump aws-sdk from 2.949.0 to 2.950.0 [`#2418`](https://github.com/opengovsg/FormSG/pull/2418)
- chore(deps-dev): bump @babel/preset-env from 7.14.7 to 7.14.8 [`#2417`](https://github.com/opengovsg/FormSG/pull/2417)
- chore(deps-dev): bump @babel/core from 7.14.6 to 7.14.8 [`#2416`](https://github.com/opengovsg/FormSG/pull/2416)
- fix(deps): bump convict-format-with-validator from 6.0.1 to 6.2.0 [`#2414`](https://github.com/opengovsg/FormSG/pull/2414)
- fix(deps): bump aws-sdk from 2.948.0 to 2.949.0 [`#2413`](https://github.com/opengovsg/FormSG/pull/2413)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2411`](https://github.com/opengovsg/FormSG/pull/2411)
- chore(deps-dev): bump @typescript-eslint/parser from 4.28.3 to 4.28.4 [`#2409`](https://github.com/opengovsg/FormSG/pull/2409)
- chore(deps-dev): bump eslint from 7.30.0 to 7.31.0 [`#2407`](https://github.com/opengovsg/FormSG/pull/2407)
- fix(deps): bump aws-sdk from 2.946.0 to 2.948.0 [`#2406`](https://github.com/opengovsg/FormSG/pull/2406)
- perf(png-size): optimize image sizes [`#2405`](https://github.com/opengovsg/FormSG/pull/2405)
- fix(deps): bump aws-sdk from 2.945.0 to 2.946.0 [`#2404`](https://github.com/opengovsg/FormSG/pull/2404)
- fix(deps): bump convict from 6.1.0 to 6.2.0 [`#2403`](https://github.com/opengovsg/FormSG/pull/2403)
- fix(deps): bump twilio from 3.65.0 to 3.66.0 [`#2402`](https://github.com/opengovsg/FormSG/pull/2402)
- fix(deps): bump nodemailer from 6.6.2 to 6.6.3 [`#2398`](https://github.com/opengovsg/FormSG/pull/2398)
- chore(audit-fixes): fix 162 vulnerability [`#2396`](https://github.com/opengovsg/FormSG/pull/2396)
- feat(form-logic): introduce form logic model validation [`#2302`](https://github.com/opengovsg/FormSG/pull/2302)
- feat: set up standalone `/shared` root folder for clean sharing of types and utils [`#2322`](https://github.com/opengovsg/FormSG/pull/2322)
- chore: merge v5.20.0 into develop [`#2392`](https://github.com/opengovsg/FormSG/pull/2392)
- chore: bump version to 5.21.0 [`027a399`](https://github.com/opengovsg/FormSG/commit/027a399f1d28ee8d598bdaba93f7361d2a5981c1)

#### [v5.20.0](https://github.com/opengovsg/FormSG/compare/v5.19.2...v5.20.0)

> 14 July 2021

- chore(deps-dev): bump lint-staged from 11.0.0 to 11.0.1 [`#2387`](https://github.com/opengovsg/FormSG/pull/2387)
- fix(deps): bump aws-sdk from 2.943.0 to 2.944.0 [`#2386`](https://github.com/opengovsg/FormSG/pull/2386)
- feat(deps): upgrade to latest TypeScript [`#2383`](https://github.com/opengovsg/FormSG/pull/2383)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2378`](https://github.com/opengovsg/FormSG/pull/2378)
- fix(deps): bump @sentry/browser from 6.8.0 to 6.9.0 [`#2376`](https://github.com/opengovsg/FormSG/pull/2376)
- fix(deps): bump libphonenumber-js from 1.9.21 to 1.9.22 [`#2377`](https://github.com/opengovsg/FormSG/pull/2377)
- fix(deps): bump @sentry/integrations from 6.8.0 to 6.9.0 [`#2375`](https://github.com/opengovsg/FormSG/pull/2375)
- chore(deps-dev): bump @typescript-eslint/parser from 4.28.2 to 4.28.3 [`#2374`](https://github.com/opengovsg/FormSG/pull/2374)
- build: move end-to-end tests to GitHub Actions [`#2353`](https://github.com/opengovsg/FormSG/pull/2353)
- chore: merge v5.19.2 into develop [`#2373`](https://github.com/opengovsg/FormSG/pull/2373)
- fix(deps): bump celebrate from 14.0.0 to 15.0.0 [`#2365`](https://github.com/opengovsg/FormSG/pull/2365)
- chore(deps-dev): bump @types/nodemailer from 6.4.3 to 6.4.4 [`#2367`](https://github.com/opengovsg/FormSG/pull/2367)
- chore(deps-dev): bump ts-node from 10.0.0 to 10.1.0 [`#2368`](https://github.com/opengovsg/FormSG/pull/2368)
- chore(deps-dev): bump @types/opossum from 4.1.1 to 4.1.2 [`#2363`](https://github.com/opengovsg/FormSG/pull/2363)
- fix(deps): bump aws-sdk from 2.941.0 to 2.943.0 [`#2366`](https://github.com/opengovsg/FormSG/pull/2366)
- chore(deps-dev): bump @types/mongodb-uri from 0.9.0 to 0.9.1 [`#2364`](https://github.com/opengovsg/FormSG/pull/2364)
- chore(deps-dev): bump @types/ejs from 3.0.6 to 3.0.7 [`#2344`](https://github.com/opengovsg/FormSG/pull/2344)
- chore(deps-dev): bump @types/express-request-id from 1.4.1 to 1.4.2 [`#2358`](https://github.com/opengovsg/FormSG/pull/2358)
- chore(deps-dev): bump type-fest from 1.2.1 to 1.2.2 [`#2357`](https://github.com/opengovsg/FormSG/pull/2357)
- chore(deps-dev): bump testcafe from 1.14.2 to 1.15.0 [`#2356`](https://github.com/opengovsg/FormSG/pull/2356)
- build: merge Release 5.19.1 into develop [`#2350`](https://github.com/opengovsg/FormSG/pull/2350)
- fix(deps): bump aws-sdk from 2.940.0 to 2.941.0 [`#2352`](https://github.com/opengovsg/FormSG/pull/2352)
- chore(deps-dev): bump @types/jest from 26.0.23 to 26.0.24 [`#2345`](https://github.com/opengovsg/FormSG/pull/2345)
- chore(deps-dev): bump @types/busboy from 0.2.3 to 0.2.4 [`#2348`](https://github.com/opengovsg/FormSG/pull/2348)
- fix(deps): bump opossum from 6.1.0 to 6.2.0 [`#2347`](https://github.com/opengovsg/FormSG/pull/2347)
- build: merge release 5.19.0 into develop [`#2324`](https://github.com/opengovsg/FormSG/pull/2324)
- chore(deps-dev): bump @types/express-rate-limit from 5.1.2 to 5.1.3 [`#2333`](https://github.com/opengovsg/FormSG/pull/2333)
- chore(deps-dev): bump @types/nodemailer from 6.4.2 to 6.4.3 [`#2343`](https://github.com/opengovsg/FormSG/pull/2343)
- fix: read email validation error message from Joi response [`#2321`](https://github.com/opengovsg/FormSG/pull/2321)
- fix: visiting archived form URL to show correct error message [`#2320`](https://github.com/opengovsg/FormSG/pull/2320)
- chore(deps-dev): bump @types/convict from 6.1.0 to 6.1.1 [`#2337`](https://github.com/opengovsg/FormSG/pull/2337)
- chore(deps-dev): bump @types/express from 4.17.12 to 4.17.13 [`#2340`](https://github.com/opengovsg/FormSG/pull/2340)
- fix(deps): bump zod from 3.4.2 to 3.5.1 [`#2339`](https://github.com/opengovsg/FormSG/pull/2339)
- fix(deps): bump aws-sdk from 2.939.0 to 2.940.0 [`#2338`](https://github.com/opengovsg/FormSG/pull/2338)
- chore(deps-dev): bump @types/mongodb from 3.6.19 to 3.6.20 [`#2335`](https://github.com/opengovsg/FormSG/pull/2335)
- chore(deps-dev): bump @types/validator from 13.6.2 to 13.6.3 [`#2336`](https://github.com/opengovsg/FormSG/pull/2336)
- chore(deps-dev): bump @types/compression from 1.7.0 to 1.7.1 [`#2334`](https://github.com/opengovsg/FormSG/pull/2334)
- chore(deps-dev): bump @types/node from 14.17.4 to 14.17.5 [`#2332`](https://github.com/opengovsg/FormSG/pull/2332)
- chore(deps-dev): bump @types/bluebird from 3.5.35 to 3.5.36 [`#2331`](https://github.com/opengovsg/FormSG/pull/2331)
- fix(admin-form.service): fixed logical error in duplicate form field [`#2301`](https://github.com/opengovsg/FormSG/pull/2301)
- fix(deps): bump zod from 3.3.4 to 3.4.2 [`#2319`](https://github.com/opengovsg/FormSG/pull/2319)
- chore(deps-dev): bump husky from 7.0.0 to 7.0.1 [`#2318`](https://github.com/opengovsg/FormSG/pull/2318)
- chore(deps-dev): bump husky from 6.0.0 to 7.0.0 [`#2289`](https://github.com/opengovsg/FormSG/pull/2289)
- chore: bump version to 5.20.0 [`58a6df0`](https://github.com/opengovsg/FormSG/commit/58a6df02c8f0a31ce7e13350db850c8510eaa797)

#### [v5.19.2](https://github.com/opengovsg/FormSG/compare/v5.19.1...v5.19.2)

> 12 July 2021

- fix: allow myinfo authtype for logout [`#2362`](https://github.com/opengovsg/FormSG/pull/2362)
- fix(BetaService): make SGID form-level beta feature [`#2369`](https://github.com/opengovsg/FormSG/pull/2369)
- fix(SGID): add sgid to User schema beta flags [`#2371`](https://github.com/opengovsg/FormSG/pull/2371)
- chore: bump version to 5.19.2 [`588730c`](https://github.com/opengovsg/FormSG/commit/588730c0559ca424ad89fd2743e72c7694cfebaf)

#### [v5.19.1](https://github.com/opengovsg/FormSG/compare/v5.18.0...v5.19.1)

> 8 July 2021

- feat: client to delete spcp cookie [`#2328`](https://github.com/opengovsg/FormSG/pull/2328)
- fix(settings): reorder and reword auth options [`#2315`](https://github.com/opengovsg/FormSG/pull/2315)
- fix(types): recognise User.betaFlags in zod [`#2314`](https://github.com/opengovsg/FormSG/pull/2314)
- feat(auth): support sgID for form submissions [`#1986`](https://github.com/opengovsg/FormSG/pull/1986)
- build: merge release 5.18.0 into develop [`#2311`](https://github.com/opengovsg/FormSG/pull/2311)
- chore(deps-dev): bump @types/convict from 6.0.2 to 6.1.0 [`#2308`](https://github.com/opengovsg/FormSG/pull/2308)
- chore(deps-dev): bump @typescript-eslint/parser from 4.28.1 to 4.28.2 [`#2306`](https://github.com/opengovsg/FormSG/pull/2306)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2307`](https://github.com/opengovsg/FormSG/pull/2307)
- fix(deps): unpin typescript [`#2305`](https://github.com/opengovsg/FormSG/pull/2305)
- fix: allow duplicating email field with PDF to storage mode [`#2303`](https://github.com/opengovsg/FormSG/pull/2303)
- feat: Remove self from collaborator list [`#2212`](https://github.com/opengovsg/FormSG/pull/2212)
- feat: Set SP/CP JWT cookie to HttpOnly [`#2193`](https://github.com/opengovsg/FormSG/pull/2193)
- fix(deps): bump zod from 3.3.3 to 3.3.4 [`#2299`](https://github.com/opengovsg/FormSG/pull/2299)
- chore(deps-dev): bump @types/validator from 13.1.4 to 13.6.2 [`#2298`](https://github.com/opengovsg/FormSG/pull/2298)
- fix(deps): bump neverthrow from 4.2.1 to 4.2.2 [`#2297`](https://github.com/opengovsg/FormSG/pull/2297)
- fix(deps): bump zod from 3.2.0 to 3.3.3 [`#2296`](https://github.com/opengovsg/FormSG/pull/2296)
- chore(deps-dev): bump eslint from 7.29.0 to 7.30.0 [`#2295`](https://github.com/opengovsg/FormSG/pull/2295)
- chore(deps-dev): bump @types/uuid from 8.3.0 to 8.3.1 [`#2294`](https://github.com/opengovsg/FormSG/pull/2294)
- fix(deps): bump aws-sdk from 2.937.0 to 2.939.0 [`#2293`](https://github.com/opengovsg/FormSG/pull/2293)
- fix(deps): bump libphonenumber-js from 1.9.20 to 1.9.21 [`#2291`](https://github.com/opengovsg/FormSG/pull/2291)
- refactor: revert the revert of encapsulate parsedResponses [`#2278`](https://github.com/opengovsg/FormSG/pull/2278)
- fix(deps): bump express-rate-limit from 5.2.6 to 5.3.0 [`#2288`](https://github.com/opengovsg/FormSG/pull/2288)
- chore(deps-dev): bump ts-node-dev from 1.1.7 to 1.1.8 [`#2285`](https://github.com/opengovsg/FormSG/pull/2285)
- fix(deps): bump aws-sdk from 2.936.0 to 2.937.0 [`#2287`](https://github.com/opengovsg/FormSG/pull/2287)
- chore(deps-dev): bump @types/mongodb from 3.6.18 to 3.6.19 [`#2286`](https://github.com/opengovsg/FormSG/pull/2286)
- fix(deps): bump twilio from 3.64.0 to 3.65.0 [`#2284`](https://github.com/opengovsg/FormSG/pull/2284)
- test(sgid): provide test coverage [`cf12c15`](https://github.com/opengovsg/FormSG/commit/cf12c150c23c8ee19c6ae5b7682489730fb30327)
- feat(auth): enable sgID [`34a9b6f`](https://github.com/opengovsg/FormSG/commit/34a9b6fa631134401706ae5e7a533bb21f2be6fc)
- fix(sgid): rework codebase in-line with review [`876fe7a`](https://github.com/opengovsg/FormSG/commit/876fe7a9748619e5ca8aac9bb1725b8b96319eb1)

#### [v5.18.0](https://github.com/opengovsg/FormSG/compare/v5.17.0...v5.18.0)

> 1 July 2021

- chore: merge release v5.17.0 back to develop [`#2281`](https://github.com/opengovsg/FormSG/pull/2281)
- feat: rename "Reference Number" to "Response ID" [`#2277`](https://github.com/opengovsg/FormSG/pull/2277)
- fix: allow creation of storage form when emails are invalid [`#2263`](https://github.com/opengovsg/FormSG/pull/2263)
- chore(deps-dev): bump ts-node-dev from 1.1.6 to 1.1.7 [`#2275`](https://github.com/opengovsg/FormSG/pull/2275)
- chore(deps-dev): bump coveralls from 3.1.0 to 3.1.1 [`#2274`](https://github.com/opengovsg/FormSG/pull/2274)
- fix(deps): bump aws-sdk from 2.935.0 to 2.936.0 [`#2273`](https://github.com/opengovsg/FormSG/pull/2273)
- chore(deps-dev): bump core-js from 3.15.1 to 3.15.2 [`#2272`](https://github.com/opengovsg/FormSG/pull/2272)
- refactor: ensure consistent filesize const [`#2079`](https://github.com/opengovsg/FormSG/pull/2079)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2271`](https://github.com/opengovsg/FormSG/pull/2271)
- fix: correctly retrieve targetFormId for redirect state [`#2261`](https://github.com/opengovsg/FormSG/pull/2261)
- fix(deps): bump @sentry/browser from 6.7.2 to 6.8.0 [`#2269`](https://github.com/opengovsg/FormSG/pull/2269)
- chore(deps-dev): bump @typescript-eslint/parser from 4.28.0 to 4.28.1 [`#2270`](https://github.com/opengovsg/FormSG/pull/2270)
- fix(deps): bump @sentry/integrations from 6.7.2 to 6.8.0 [`#2268`](https://github.com/opengovsg/FormSG/pull/2268)
- feat: Admin form UI changes to "Edit Welcome" fields [`#2258`](https://github.com/opengovsg/FormSG/pull/2258)
- fix: upgrade mongoose from 5.12.12 to 5.12.13 [`#2257`](https://github.com/opengovsg/FormSG/pull/2257)
- fix(deps): bump aws-sdk from 2.933.0 to 2.935.0 [`#2259`](https://github.com/opengovsg/FormSG/pull/2259)
- chore(deps-dev): bump prettier from 2.3.1 to 2.3.2 [`#2260`](https://github.com/opengovsg/FormSG/pull/2260)
- fix(deps): bump aws-sdk from 2.932.0 to 2.933.0 [`#2252`](https://github.com/opengovsg/FormSG/pull/2252)
- chore(deps-dev): bump optimize-css-assets-webpack-plugin [`#2251`](https://github.com/opengovsg/FormSG/pull/2251)
- chore: bump version to v5.18.0 [`bb10467`](https://github.com/opengovsg/FormSG/commit/bb104678690ffaa1317c2982570e45af06688874)

#### [v5.17.0](https://github.com/opengovsg/FormSG/compare/v5.16.0...v5.17.0)

> 24 June 2021

- refactor: revert "refactor(email-submission): encapsulate parsedResponses (#2206)" [`#2248`](https://github.com/opengovsg/FormSG/pull/2248)
- feat(config): support config via dotenv, use EB to create file [`#2194`](https://github.com/opengovsg/FormSG/pull/2194)
- chore(deps-dev): bump @types/node from 14.17.3 to 14.17.4 [`#2245`](https://github.com/opengovsg/FormSG/pull/2245)
- chore(deps-dev): bump core-js from 3.15.0 to 3.15.1 [`#2243`](https://github.com/opengovsg/FormSG/pull/2243)
- docs(script): add script to sync (has)AllowedEmailDomains [`#2234`](https://github.com/opengovsg/FormSG/pull/2234)
- test: fix flaky form feedback test [`#2241`](https://github.com/opengovsg/FormSG/pull/2241)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2239`](https://github.com/opengovsg/FormSG/pull/2239)
- fix(deps): bump nocache from 3.0.0 to 3.0.1 [`#2236`](https://github.com/opengovsg/FormSG/pull/2236)
- chore(deps-dev): bump @babel/preset-env from 7.14.5 to 7.14.7 [`#2238`](https://github.com/opengovsg/FormSG/pull/2238)
- fix(deps): bump aws-sdk from 2.931.0 to 2.932.0 [`#2237`](https://github.com/opengovsg/FormSG/pull/2237)
- refactor(feature-manager): delete remaining unused code [`#2223`](https://github.com/opengovsg/FormSG/pull/2223)
- feat(feature-manager): remove spcp-myinfo from feature manager [`#2222`](https://github.com/opengovsg/FormSG/pull/2222)
- feat(feature-manager): remove sms from feature manager [`#2218`](https://github.com/opengovsg/FormSG/pull/2218)
- refactor: convert CsvMergedHeadersGenerator to typescript [`#2080`](https://github.com/opengovsg/FormSG/pull/2080)
- refactor(email-submission): encapsulate parsedResponses [`#2206`](https://github.com/opengovsg/FormSG/pull/2206)
- build: merge release 5.16.0 into develop [`#2230`](https://github.com/opengovsg/FormSG/pull/2230)
- chore(deps-dev): bump @typescript-eslint/parser from 4.27.0 to 4.28.0 [`#2226`](https://github.com/opengovsg/FormSG/pull/2226)
- chore(deps-dev): bump core-js from 3.14.0 to 3.15.0 [`#2225`](https://github.com/opengovsg/FormSG/pull/2225)
- chore: bump version to v5.17.0 [`c01e980`](https://github.com/opengovsg/FormSG/commit/c01e980e544695743985553e67b8dc66e065e2a3)
- build(ci): create .env files in EB with Param Store [`ac27242`](https://github.com/opengovsg/FormSG/commit/ac2724276bef8e4bd47211efa32b24a5a8cb1738)
- docs(deploy): add information concerning SSM params [`ef7d79f`](https://github.com/opengovsg/FormSG/commit/ef7d79fdfac7c482504aa2e2621b4b190479f070)

#### [v5.16.0](https://github.com/opengovsg/FormSG/compare/v5.15.0...v5.16.0)

> 22 June 2021

- fix(deps): bump @sentry/browser from 6.7.1 to 6.7.2 [`#2228`](https://github.com/opengovsg/FormSG/pull/2228)
- fix(deps): bump @sentry/integrations from 6.7.1 to 6.7.2 [`#2227`](https://github.com/opengovsg/FormSG/pull/2227)
- fix(deps): bump libphonenumber-js from 1.9.19 to 1.9.20 [`#2224`](https://github.com/opengovsg/FormSG/pull/2224)
- fix: Clean-up and right-align home page statistics [`#2219`](https://github.com/opengovsg/FormSG/pull/2219)
- feat(feature-manager): remove webhooks, verified content [`#2159`](https://github.com/opengovsg/FormSG/pull/2159)
- feat(feature-manager): remove verified fields from feature manager [`#2158`](https://github.com/opengovsg/FormSG/pull/2158)
- test: fix flaky form feedback test [`#2217`](https://github.com/opengovsg/FormSG/pull/2217)
- fix(deps): bump aws-sdk from 2.930.0 to 2.931.0 [`#2214`](https://github.com/opengovsg/FormSG/pull/2214)
- chore(deps-dev): bump eslint from 7.28.0 to 7.29.0 [`#2216`](https://github.com/opengovsg/FormSG/pull/2216)
- fix(deps): bump nodemailer from 6.6.1 to 6.6.2 [`#2215`](https://github.com/opengovsg/FormSG/pull/2215)
- feat(incoming-encrypt-submission): add more tests [`#2211`](https://github.com/opengovsg/FormSG/pull/2211)
- fix(deps): bump aws-sdk from 2.929.0 to 2.930.0 [`#2203`](https://github.com/opengovsg/FormSG/pull/2203)
- fix(deps): bump twilio from 3.63.1 to 3.64.0 [`#2205`](https://github.com/opengovsg/FormSG/pull/2205)
- fix(deps): bump @opengovsg/formsg-sdk from 0.8.4-beta.0 to 0.9.0 [`#2204`](https://github.com/opengovsg/FormSG/pull/2204)
- chore(deps-dev): bump type-fest from 1.2.0 to 1.2.1 [`#2202`](https://github.com/opengovsg/FormSG/pull/2202)
- feat: restore UEN field [`#2199`](https://github.com/opengovsg/FormSG/pull/2199)
- feat: add and call v3 API for retrieving individual admin form (#2113) [`#2201`](https://github.com/opengovsg/FormSG/pull/2201)
- chore: remove redundant ValidationOption object properties for short text, long text and number fields (#2040) [`#2200`](https://github.com/opengovsg/FormSG/pull/2200)
- feat(AdminFormCtl): remove read permissionList.read key from Joi [`#2197`](https://github.com/opengovsg/FormSG/pull/2197)
- chore: merge v5.15.0 into develop [`#2195`](https://github.com/opengovsg/FormSG/pull/2195)
- feat(feature-manager): remove Captcha from feature manager [`#2157`](https://github.com/opengovsg/FormSG/pull/2157)
- docs(script): add script to remove permissionList.read key from the db [`#2190`](https://github.com/opengovsg/FormSG/pull/2190)
- chore(deps-dev): bump @opengovsg/mockpass from 2.7.3 to 2.7.4 [`#2192`](https://github.com/opengovsg/FormSG/pull/2192)
- fix(deps): bump aws-sdk from 2.928.0 to 2.929.0 [`#2191`](https://github.com/opengovsg/FormSG/pull/2191)
- chore: improve logging for webhook retries [`#2186`](https://github.com/opengovsg/FormSG/pull/2186)
- chore: merge v5.14.1 into develop [`#2179`](https://github.com/opengovsg/FormSG/pull/2179)
- fix(deps): bump @sentry/integrations from 6.7.0 to 6.7.1 [`#2181`](https://github.com/opengovsg/FormSG/pull/2181)
- chore(deps-dev): bump @babel/core from 7.14.5 to 7.14.6 [`#2185`](https://github.com/opengovsg/FormSG/pull/2185)
- fix(deps): bump @sentry/browser from 6.7.0 to 6.7.1 [`#2184`](https://github.com/opengovsg/FormSG/pull/2184)
- fix(deps): bump @babel/runtime from 7.14.5 to 7.14.6 [`#2183`](https://github.com/opengovsg/FormSG/pull/2183)
- fix(deps): bump aws-sdk from 2.927.0 to 2.928.0 [`#2182`](https://github.com/opengovsg/FormSG/pull/2182)
- chore: merge v5.14.0 into develop [`#2174`](https://github.com/opengovsg/FormSG/pull/2174)
- feat: update landing spcp image, minify app images [`#2173`](https://github.com/opengovsg/FormSG/pull/2173)
- chore: bump version to 5.16.0 [`1288985`](https://github.com/opengovsg/FormSG/commit/128898523c9fe31ddf970f2e175074bfecb80163)

#### [v5.15.0](https://github.com/opengovsg/FormSG/compare/v5.14.1...v5.15.0)

> 15 June 2021

- feat: Add webhook support for storage mode attachments [`#1713`](https://github.com/opengovsg/FormSG/pull/1713)
- chore: bump version to 5.15.0 [`4773b05`](https://github.com/opengovsg/FormSG/commit/4773b0582bb525e8807f30ebf117bcbb4f393f39)

#### [v5.14.1](https://github.com/opengovsg/FormSG/compare/v5.14.0...v5.14.1)

> 15 June 2021

- chore: bump version to v5.14.1 [`d7a612e`](https://github.com/opengovsg/FormSG/commit/d7a612e55ed56aac1d7784d25a8b894b924f3401)
- fix: allow read key in permissionList when updating collaborators [`6ae1af6`](https://github.com/opengovsg/FormSG/commit/6ae1af6859e8b9be275204f4274ba396a6769ff4)

#### [v5.14.0](https://github.com/opengovsg/FormSG/compare/v5.13.1...v5.14.0)

> 15 June 2021

- feat: revert backwards-incompatible changes for v5.14.0 [`#2169`](https://github.com/opengovsg/FormSG/pull/2169)
- fix(auth.client.controller): add missing undefinedness check [`#2168`](https://github.com/opengovsg/FormSG/pull/2168)
- refactor: simplify isUenValid logic [`#2156`](https://github.com/opengovsg/FormSG/pull/2156)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.7 to 1.4.8 [`#2164`](https://github.com/opengovsg/FormSG/pull/2164)
- fix(deps): bump @sentry/integrations from 6.6.0 to 6.7.0 [`#2163`](https://github.com/opengovsg/FormSG/pull/2163)
- chore(deps-dev): bump @typescript-eslint/parser from 4.26.1 to 4.27.0 [`#2162`](https://github.com/opengovsg/FormSG/pull/2162)
- refactor(encrypt-submission): introduce IncomingEncryptSubmission [`#1987`](https://github.com/opengovsg/FormSG/pull/1987)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2161`](https://github.com/opengovsg/FormSG/pull/2161)
- fix(deps): bump @sentry/browser from 6.6.0 to 6.7.0 [`#2160`](https://github.com/opengovsg/FormSG/pull/2160)
- refactor(angularjs): remove angular-moment [`#2154`](https://github.com/opengovsg/FormSG/pull/2154)
- feat: add UEN field [`#2100`](https://github.com/opengovsg/FormSG/pull/2100)
- build: mute Localstack logs [`#2146`](https://github.com/opengovsg/FormSG/pull/2146)
- feat(feature-manager): remove GoogleAnalytics feature [`#2127`](https://github.com/opengovsg/FormSG/pull/2127)
- feat(feature-manager): hardcode /features API response [`#2149`](https://github.com/opengovsg/FormSG/pull/2149)
- fix(deps): bump zod from 3.1.0 to 3.2.0 [`#2151`](https://github.com/opengovsg/FormSG/pull/2151)
- fix(deps): bump aws-sdk from 2.925.0 to 2.927.0 [`#2153`](https://github.com/opengovsg/FormSG/pull/2153)
- chore(deps-dev): bump @types/mongodb from 3.6.17 to 3.6.18 [`#2152`](https://github.com/opengovsg/FormSG/pull/2152)
- chore(deps-dev): bump htmlhint from 0.14.2 to 0.15.1 [`#2150`](https://github.com/opengovsg/FormSG/pull/2150)
- chore: merge v5.13.1 into develop [`#2144`](https://github.com/opengovsg/FormSG/pull/2144)
- docs(feature-manager): update docs to reflect FeatureManager removal [`#2145`](https://github.com/opengovsg/FormSG/pull/2145)
- feat(feature-manager): remove Sentry from feature manager [`#2130`](https://github.com/opengovsg/FormSG/pull/2130)
- fix(submissions): remove captcha dependence on feature toggle [`#2143`](https://github.com/opengovsg/FormSG/pull/2143)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#2141`](https://github.com/opengovsg/FormSG/pull/2141)
- fix(deps): bump aws-sdk from 2.924.0 to 2.925.0 [`#2136`](https://github.com/opengovsg/FormSG/pull/2136)
- fix(deps): bump @sentry/browser from 6.5.1 to 6.6.0 [`#2135`](https://github.com/opengovsg/FormSG/pull/2135)
- chore(deps-dev): bump @babel/preset-env from 7.14.4 to 7.14.5 [`#2140`](https://github.com/opengovsg/FormSG/pull/2140)
- fix(deps): bump @babel/runtime from 7.14.0 to 7.14.5 [`#2139`](https://github.com/opengovsg/FormSG/pull/2139)
- chore(deps-dev): bump @babel/core from 7.14.3 to 7.14.5 [`#2138`](https://github.com/opengovsg/FormSG/pull/2138)
- fix(deps): bump @sentry/integrations from 6.5.1 to 6.6.0 [`#2137`](https://github.com/opengovsg/FormSG/pull/2137)
- test(adminsubmissionservice): unit tests for download methods [`#2129`](https://github.com/opengovsg/FormSG/pull/2129)
- feat(feature-manager): remove Intranet from feature manager [`#2131`](https://github.com/opengovsg/FormSG/pull/2131)
- refactor(submissions.client.factory): refactored download methods [`#2054`](https://github.com/opengovsg/FormSG/pull/2054)
- refactor(auth.client.service): refactor to Typescript [`#2132`](https://github.com/opengovsg/FormSG/pull/2132)
- test: remove basic and full e2e test separation [`#2128`](https://github.com/opengovsg/FormSG/pull/2128)
- fix(auth): make login emails case-insensitive [`#2125`](https://github.com/opengovsg/FormSG/pull/2125)
- feat(feature-manager): tear out AggregateStats feature [`#2120`](https://github.com/opengovsg/FormSG/pull/2120)
- feat(feature-manager): remove feature toggles from frontend [`#2118`](https://github.com/opengovsg/FormSG/pull/2118)
- refactor: formFactoryClientService [`#2117`](https://github.com/opengovsg/FormSG/pull/2117)
- chore(deps-dev): bump csv-parse from 4.15.4 to 4.16.0 [`#2124`](https://github.com/opengovsg/FormSG/pull/2124)
- fix(deps): bump aws-sdk from 2.923.0 to 2.924.0 [`#2123`](https://github.com/opengovsg/FormSG/pull/2123)
- chore(deps-dev): bump @types/validator from 13.1.3 to 13.1.4 [`#2122`](https://github.com/opengovsg/FormSG/pull/2122)
- test: loosen URL check in e2e test [`#2119`](https://github.com/opengovsg/FormSG/pull/2119)
- feat: add and call v3 API for retrieving individual admin form [`#2113`](https://github.com/opengovsg/FormSG/pull/2113)
- chore: remove blocking of SP and RP admin updates [`#2114`](https://github.com/opengovsg/FormSG/pull/2114)
- refactor(auth.client): (1) extract email validation and send login otp flow to Typescript [`#2084`](https://github.com/opengovsg/FormSG/pull/2084)
- feat: store only user ID in session [`#1849`](https://github.com/opengovsg/FormSG/pull/1849)
- fix: return storage mode submission version when when retrieving from server [`#2112`](https://github.com/opengovsg/FormSG/pull/2112)
- refactor: replace $resource in angularjs form-api.client.factory.js with typescript FormService  [`#1947`](https://github.com/opengovsg/FormSG/pull/1947)
- refactor(ts-migration): ndjsonstream and process-decrypted-content [`#2111`](https://github.com/opengovsg/FormSG/pull/2111)
- chore: remove redundant ValidationOption object properties for short text, long text and number fields [`#2040`](https://github.com/opengovsg/FormSG/pull/2040)
- chore(deps-dev): bump @types/node from 14.17.2 to 14.17.3 [`#2108`](https://github.com/opengovsg/FormSG/pull/2108)
- chore(deps-dev): bump ts-essentials from 7.0.1 to 7.0.2 [`#2110`](https://github.com/opengovsg/FormSG/pull/2110)
- chore(deps-dev): bump @types/express-rate-limit from 5.1.1 to 5.1.2 [`#2109`](https://github.com/opengovsg/FormSG/pull/2109)
- fix(deps): bump zod from 3.0.0 to 3.1.0 [`#2107`](https://github.com/opengovsg/FormSG/pull/2107)
- fix(deps): bump aws-sdk from 2.922.0 to 2.923.0 [`#2105`](https://github.com/opengovsg/FormSG/pull/2105)
- chore: merge release v5.13.0 into develop [`#2102`](https://github.com/opengovsg/FormSG/pull/2102)
- feat: Add webhook support for storage mode attachments [`#1713`](https://github.com/opengovsg/FormSG/pull/1713)
- refactor(auth.client.service): refactor to Typescript (#2132) [`#2066`](https://github.com/opengovsg/FormSG/issues/2066)
- chore: bump version to 5.14.0 [`a3f6291`](https://github.com/opengovsg/FormSG/commit/a3f6291e0800c18024b635344aafcddcd7c0a567)

#### [v5.13.1](https://github.com/opengovsg/FormSG/compare/v5.13.0...v5.13.1)

> 11 June 2021

- chore: bump version to 5.13.1 [`7c87bf3`](https://github.com/opengovsg/FormSG/commit/7c87bf3af16347b630581427bc9223a84846dea3)
- feat(verification): up expiry time to 30min [`34b28c8`](https://github.com/opengovsg/FormSG/commit/34b28c87c14e8e0b55276e5a21b6f5473c436e24)

#### [v5.13.0](https://github.com/opengovsg/FormSG/compare/v5.12.1...v5.13.0)

> 8 June 2021

- fix: use correct argument key when counting form submissions [`#2101`](https://github.com/opengovsg/FormSG/pull/2101)
- chore(adminsubmissionsservice): renamed form to submissions to reflect context [`#2098`](https://github.com/opengovsg/FormSG/pull/2098)
- feat: enable retries for webhooks [`#2093`](https://github.com/opengovsg/FormSG/pull/2093)
- feat: log form updates [`#2063`](https://github.com/opengovsg/FormSG/pull/2063)
- chore: remove endPage.buttons key from database  [`#2087`](https://github.com/opengovsg/FormSG/pull/2087)
- feat: sort responses for csv download according to creation date [`#2028`](https://github.com/opengovsg/FormSG/pull/2028)
- fix(deps): downgrade typescript to 4.2.4 and pin [`#2097`](https://github.com/opengovsg/FormSG/pull/2097)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2095`](https://github.com/opengovsg/FormSG/pull/2095)
- chore(deps-dev): bump typescript from 4.2.4 to 4.3.2 [`#2096`](https://github.com/opengovsg/FormSG/pull/2096)
- chore(deps-dev): bump @typescript-eslint/parser from 4.26.0 to 4.26.1 [`#2094`](https://github.com/opengovsg/FormSG/pull/2094)
- fix(deps): downgrade typescript to 4.2.4 [`#2092`](https://github.com/opengovsg/FormSG/pull/2092)
- refactor(submissions.client.factory): extract admin form features [`#1983`](https://github.com/opengovsg/FormSG/pull/1983)
- chore(deps-dev): bump prettier from 2.2.1 to 2.3.1 [`#2075`](https://github.com/opengovsg/FormSG/pull/2075)
- fix: restore typings to some model static methods [`#2067`](https://github.com/opengovsg/FormSG/pull/2067)
- fix(deps): bump aws-sdk from 2.920.0 to 2.922.0 [`#2078`](https://github.com/opengovsg/FormSG/pull/2078)
- chore(deps-dev): bump eslint from 7.27.0 to 7.28.0 [`#2077`](https://github.com/opengovsg/FormSG/pull/2077)
- chore(deps-dev): bump core-js from 3.13.1 to 3.14.0 [`#2076`](https://github.com/opengovsg/FormSG/pull/2076)
- docs(script): add scripts to privatize all sp/rp student forms [`#2073`](https://github.com/opengovsg/FormSG/pull/2073)
- fix(deps): bump nocache from 2.1.0 to 3.0.0 [`#2068`](https://github.com/opengovsg/FormSG/pull/2068)
- fix(deps): bump @sentry/integrations from 6.5.0 to 6.5.1 [`#2071`](https://github.com/opengovsg/FormSG/pull/2071)
- fix(deps): bump twilio from 3.63.0 to 3.63.1 [`#2072`](https://github.com/opengovsg/FormSG/pull/2072)
- fix(deps): bump aws-sdk from 2.919.0 to 2.920.0 [`#2070`](https://github.com/opengovsg/FormSG/pull/2070)
- fix(deps): bump @sentry/browser from 6.5.0 to 6.5.1 [`#2069`](https://github.com/opengovsg/FormSG/pull/2069)
- refactor(formApiClientFactory): rearrange types [`#2061`](https://github.com/opengovsg/FormSG/pull/2061)
- docs(readme): remove active contributors [`#2064`](https://github.com/opengovsg/FormSG/pull/2064)
- refactor(beta): migrate to TypeScript [`#2058`](https://github.com/opengovsg/FormSG/pull/2058)
- refactor: replace set hook with validator hook in emailField model [`#1971`](https://github.com/opengovsg/FormSG/pull/1971)
- fix(deps): bump aws-sdk from 2.918.0 to 2.919.0 [`#2060`](https://github.com/opengovsg/FormSG/pull/2060)
- chore(deps-dev): bump @types/node from 14.17.1 to 14.17.2 [`#2059`](https://github.com/opengovsg/FormSG/pull/2059)
- fix(deps): update mongoose to 5.12.12, update model types [`#2046`](https://github.com/opengovsg/FormSG/pull/2046)
- chore(deps-dev): bump type-fest from 0.20.2 to 1.2.0 [`#2049`](https://github.com/opengovsg/FormSG/pull/2049)
- test(betas): provide coverage [`23f9a9f`](https://github.com/opengovsg/FormSG/commit/23f9a9fe9675eab1d25c1983a08a7c76e0139d52)
- chore: bump version to v5.13.0 [`4516bbc`](https://github.com/opengovsg/FormSG/commit/4516bbcaf2ef2d99830cb5abb0ee26e2d53b31c2)

#### [v5.12.1](https://github.com/opengovsg/FormSG/compare/v5.12.0...v5.12.1)

> 8 June 2021

- chore: merge v5.12.1 into develop [`#2051`](https://github.com/opengovsg/FormSG/pull/2051)
- chore(deps-dev): bump @opengovsg/mockpass from 2.7.2 to 2.7.3 [`#2050`](https://github.com/opengovsg/FormSG/pull/2050)
- docs(scripts): add scripts to set student logos to selected forms [`#2048`](https://github.com/opengovsg/FormSG/pull/2048)
- chore: merge v5.12.0 into develop [`#2044`](https://github.com/opengovsg/FormSG/pull/2044)
- fix: deny non-GET requests from RP and SP domains [`9a2c9dc`](https://github.com/opengovsg/FormSG/commit/9a2c9dc0f3287b35e03bf48674c7ef57411ffe87)
- chore: bump version to 5.12.1 [`6c415d2`](https://github.com/opengovsg/FormSG/commit/6c415d210186e9e797ca839a010032b469d6e9c4)

#### [v5.12.0](https://github.com/opengovsg/FormSG/compare/v5.11.0...v5.12.0)

> 1 June 2021

- build: upgrade application node version to v14 (by updating Docker image) [`#2038`](https://github.com/opengovsg/FormSG/pull/2038)
- feat: Deduplicate Mongodb Error Messages [`#1996`](https://github.com/opengovsg/FormSG/pull/1996)
- ref: remove usage of express-serve-static-core types (ParamsDictionary, Query) [`#1848`](https://github.com/opengovsg/FormSG/pull/1848)
- chore(deps-dev): bump @typescript-eslint/parser from 4.25.0 to 4.26.0 [`#2035`](https://github.com/opengovsg/FormSG/pull/2035)
- fix(deps): bump @sentry/integrations from 6.4.1 to 6.5.0 [`#2036`](https://github.com/opengovsg/FormSG/pull/2036)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#2034`](https://github.com/opengovsg/FormSG/pull/2034)
- fix(deps): bump @sentry/browser from 6.4.1 to 6.5.0 [`#2033`](https://github.com/opengovsg/FormSG/pull/2033)
- chore(deps-dev): bump @opengovsg/mockpass from 2.7.0 to 2.7.2 [`#2031`](https://github.com/opengovsg/FormSG/pull/2031)
- chore(deps-dev): bump eslint-plugin-import from 2.23.3 to 2.23.4 [`#1995`](https://github.com/opengovsg/FormSG/pull/1995)
- chore(deps-dev): bump @babel/preset-env from 7.14.2 to 7.14.4 [`#1994`](https://github.com/opengovsg/FormSG/pull/1994)
- fix(deps): bump aws-sdk from 2.916.0 to 2.918.0 [`#1993`](https://github.com/opengovsg/FormSG/pull/1993)
- chore(deps-dev): bump date-fns from 2.21.3 to 2.22.1 [`#1992`](https://github.com/opengovsg/FormSG/pull/1992)
- chore(deps-dev): bump @types/mongodb from 3.6.16 to 3.6.17 [`#1991`](https://github.com/opengovsg/FormSG/pull/1991)
- chore(deps-dev): bump core-js from 3.13.0 to 3.13.1 [`#1990`](https://github.com/opengovsg/FormSG/pull/1990)
- fix(deps): bump aws-sdk from 2.914.0 to 2.916.0 [`#1985`](https://github.com/opengovsg/FormSG/pull/1985)
- chore(deps-dev): bump typescript from 4.2.4 to 4.3.2 [`#1984`](https://github.com/opengovsg/FormSG/pull/1984)
- refactor(verification): migrate otp verification to new v3 routes [`#1926`](https://github.com/opengovsg/FormSG/pull/1926)
- refactor(verification): migrate otp generation to new api endpoint [`#1916`](https://github.com/opengovsg/FormSG/pull/1916)
- feat: display different e-service placeholder text for singpass and corpass [`#1968`](https://github.com/opengovsg/FormSG/pull/1968)
- refactor: Convert form-feedback.client.factory.js, CsvGenerator.js to TypeScript [`#1899`](https://github.com/opengovsg/FormSG/pull/1899)
- fix: upgrade mongoose from 5.12.5 to 5.12.7 [`#1977`](https://github.com/opengovsg/FormSG/pull/1977)
- chore(deps-dev): bump core-js from 3.12.1 to 3.13.0 [`#1978`](https://github.com/opengovsg/FormSG/pull/1978)
- fix(deps): bump aws-sdk from 2.913.0 to 2.914.0 [`#1980`](https://github.com/opengovsg/FormSG/pull/1980)
- fix(deps): bump libphonenumber-js from 1.9.18 to 1.9.19 [`#1979`](https://github.com/opengovsg/FormSG/pull/1979)
- fix(deps): bump opossum from 6.0.1 to 6.1.0 [`#1976`](https://github.com/opengovsg/FormSG/pull/1976)
- chore(deps-dev): bump @types/express from 4.17.11 to 4.17.12 [`#1975`](https://github.com/opengovsg/FormSG/pull/1975)
- fix(deps): bump aws-sdk from 2.912.0 to 2.913.0 [`#1974`](https://github.com/opengovsg/FormSG/pull/1974)
- chore(deps-dev): bump @types/express-serve-static-core [`#1973`](https://github.com/opengovsg/FormSG/pull/1973)
- chore(deps-dev): bump @types/node from 14.17.0 to 14.17.1 [`#1972`](https://github.com/opengovsg/FormSG/pull/1972)
- fix: add types to RequestHandler in submitEncryptModeForm [`#1889`](https://github.com/opengovsg/FormSG/pull/1889)
- chore: merge v5.11.0 into develop [`#1969`](https://github.com/opengovsg/FormSG/pull/1969)
- fix(verification): loosen OTP waiting time by 2 seconds [`#1957`](https://github.com/opengovsg/FormSG/pull/1957)
- chore: bump version to 5.12.0 [`85759bc`](https://github.com/opengovsg/FormSG/commit/85759bc9dc01f73da3cbd0ec73c636e58e983948)

#### [v5.11.0](https://github.com/opengovsg/FormSG/compare/v5.10.0...v5.11.0)

> 25 May 2021

- fix: set form logo default value when creating form document [`#1966`](https://github.com/opengovsg/FormSG/pull/1966)
- chore(deps-dev): bump ts-node from 9.1.1 to 10.0.0 [`#1964`](https://github.com/opengovsg/FormSG/pull/1964)
- feat: extract public form submission flow (and preview) to specific Typescript services [`#1917`](https://github.com/opengovsg/FormSG/pull/1917)
- refactor: convert rating.client.service.js to typescript enum [`#1955`](https://github.com/opengovsg/FormSG/pull/1955)
- chore(deps-dev): bump @typescript-eslint/parser from 4.24.0 to 4.25.0 [`#1959`](https://github.com/opengovsg/FormSG/pull/1959)
- chore(deps-dev): bump concurrently from 6.1.0 to 6.2.0 [`#1961`](https://github.com/opengovsg/FormSG/pull/1961)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1963`](https://github.com/opengovsg/FormSG/pull/1963)
- chore(deps-dev): bump @opengovsg/mockpass from 2.6.10 to 2.7.0 [`#1962`](https://github.com/opengovsg/FormSG/pull/1962)
- chore(deps-dev): bump @types/nodemailer from 6.4.1 to 6.4.2 [`#1960`](https://github.com/opengovsg/FormSG/pull/1960)
- chore(deps-dev): bump auto-changelog from 2.2.1 to 2.3.0 [`#1958`](https://github.com/opengovsg/FormSG/pull/1958)
- feat: add enable captcha infobox [`#1908`](https://github.com/opengovsg/FormSG/pull/1908)
- fix(deps): bump libphonenumber-js from 1.9.17 to 1.9.18 [`#1954`](https://github.com/opengovsg/FormSG/pull/1954)
- chore(deps-dev): bump @types/mongodb from 3.6.14 to 3.6.16 [`#1953`](https://github.com/opengovsg/FormSG/pull/1953)
- chore(deps-dev): bump eslint-plugin-import from 2.23.2 to 2.23.3 [`#1952`](https://github.com/opengovsg/FormSG/pull/1952)
- fix(deps): bump nodemailer from 6.6.0 to 6.6.1 [`#1951`](https://github.com/opengovsg/FormSG/pull/1951)
- fix(deps): bump aws-sdk from 2.910.0 to 2.912.0 [`#1950`](https://github.com/opengovsg/FormSG/pull/1950)
- chore(deps-dev): bump eslint from 7.26.0 to 7.27.0 [`#1948`](https://github.com/opengovsg/FormSG/pull/1948)
- fix(deps): bump @stablelib/base64 from 1.0.0 to 1.0.1 [`#1949`](https://github.com/opengovsg/FormSG/pull/1949)
- fix(deps): bump express-session from 1.17.1 to 1.17.2 [`#1946`](https://github.com/opengovsg/FormSG/pull/1946)
- fix(deps): bump twilio from 3.62.0 to 3.63.0 [`#1945`](https://github.com/opengovsg/FormSG/pull/1945)
- fix(deps): bump aws-sdk from 2.909.0 to 2.910.0 [`#1944`](https://github.com/opengovsg/FormSG/pull/1944)
- feat: implement specific API for duplicating form fields [`#1907`](https://github.com/opengovsg/FormSG/pull/1907)
- fix(encrypt-submission): shift encrypt mode form guard higher up the pipeline [`#1929`](https://github.com/opengovsg/FormSG/pull/1929)
- fix(deps): bump @sentry/integrations from 6.4.0 to 6.4.1 [`#1931`](https://github.com/opengovsg/FormSG/pull/1931)
- fix(deps): bump aws-sdk from 2.908.0 to 2.909.0 [`#1934`](https://github.com/opengovsg/FormSG/pull/1934)
- fix(deps): bump @sentry/browser from 6.4.0 to 6.4.1 [`#1933`](https://github.com/opengovsg/FormSG/pull/1933)
- chore(deps-dev): bump @types/mongodb from 3.6.12 to 3.6.14 [`#1932`](https://github.com/opengovsg/FormSG/pull/1932)
- refactor(admin-form): extract update form startpage [`#1833`](https://github.com/opengovsg/FormSG/pull/1833)
- build: mute database container logs [`#1927`](https://github.com/opengovsg/FormSG/pull/1927)
- feat: upgrade myinfo-gov-client to 4.0.0 [`#1925`](https://github.com/opengovsg/FormSG/pull/1925)
- feat: add response ID to thank you page [`#1855`](https://github.com/opengovsg/FormSG/pull/1855)
- refactor(verification): reset field verification state when field changes [`#1900`](https://github.com/opengovsg/FormSG/pull/1900)
- chore(deps-dev): bump @babel/core from 7.14.2 to 7.14.3 [`#1920`](https://github.com/opengovsg/FormSG/pull/1920)
- fix(deps): bump aws-sdk from 2.907.0 to 2.908.0 [`#1922`](https://github.com/opengovsg/FormSG/pull/1922)
- chore(deps-dev): bump @types/node from 14.14.45 to 14.17.0 [`#1921`](https://github.com/opengovsg/FormSG/pull/1921)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#1919`](https://github.com/opengovsg/FormSG/pull/1919)
- chore(deps-dev): bump @types/bluebird from 3.5.34 to 3.5.35 [`#1918`](https://github.com/opengovsg/FormSG/pull/1918)
- chore(pull_request_template): adds breaking changes section to github template [`#1915`](https://github.com/opengovsg/FormSG/pull/1915)
- fix(deps): bump @sentry/integrations from 6.3.6 to 6.4.0 [`#1912`](https://github.com/opengovsg/FormSG/pull/1912)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1911`](https://github.com/opengovsg/FormSG/pull/1911)
- fix(deps): bump @sentry/browser from 6.3.6 to 6.4.0 [`#1913`](https://github.com/opengovsg/FormSG/pull/1913)
- chore(deps-dev): bump @typescript-eslint/parser from 4.23.0 to 4.24.0 [`#1910`](https://github.com/opengovsg/FormSG/pull/1910)
- refactor: extract create logic endpoint / refactor $watchCollection [`#1796`](https://github.com/opengovsg/FormSG/pull/1796)
- chore: merge release v5.10.1 into develop [`#1898`](https://github.com/opengovsg/FormSG/pull/1898)
- fix(deps): bump aws-sdk from 2.906.0 to 2.907.0 [`#1894`](https://github.com/opengovsg/FormSG/pull/1894)
- chore(deps-dev): bump @types/convict from 6.0.1 to 6.0.2 [`#1893`](https://github.com/opengovsg/FormSG/pull/1893)
- chore(deps-dev): bump eslint-plugin-import from 2.22.1 to 2.23.2 [`#1891`](https://github.com/opengovsg/FormSG/pull/1891)
- refactor(verification): migrate verified field [`#1866`](https://github.com/opengovsg/FormSG/pull/1866)
- chore(deps-dev): bump @babel/core from 7.14.0 to 7.14.2 [`#1882`](https://github.com/opengovsg/FormSG/pull/1882)
- chore(deps-dev): bump @types/node from 14.14.44 to 14.14.45 [`#1884`](https://github.com/opengovsg/FormSG/pull/1884)
- fix(deps): bump aws-sdk from 2.905.0 to 2.906.0 [`#1883`](https://github.com/opengovsg/FormSG/pull/1883)
- chore(deps-dev): bump @babel/preset-env from 7.14.1 to 7.14.2 [`#1881`](https://github.com/opengovsg/FormSG/pull/1881)
- chore(deps-dev): bump testcafe from 1.14.1 to 1.14.2 [`#1880`](https://github.com/opengovsg/FormSG/pull/1880)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#1879`](https://github.com/opengovsg/FormSG/pull/1879)
- chore(deps-dev): bump @opengovsg/mockpass from 2.6.9 to 2.6.10 [`#1878`](https://github.com/opengovsg/FormSG/pull/1878)
- fix(deps): bump aws-sdk from 2.904.0 to 2.905.0 [`#1877`](https://github.com/opengovsg/FormSG/pull/1877)
- chore(deps-dev): bump testcafe from 1.14.0 to 1.14.1 [`#1876`](https://github.com/opengovsg/FormSG/pull/1876)
- refactor: convert color-themes.client.service.js to TypeScript enum [`#1846`](https://github.com/opengovsg/FormSG/pull/1846)
- build: migrate unit tests to GitHub Actions [`#1870`](https://github.com/opengovsg/FormSG/pull/1870)
- chore: merge release v5.10.0 back to develop [`#1865`](https://github.com/opengovsg/FormSG/pull/1865)
- fix(deps): bump aws-sdk from 2.903.0 to 2.904.0 [`#1869`](https://github.com/opengovsg/FormSG/pull/1869)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1868`](https://github.com/opengovsg/FormSG/pull/1868)
- fix(deps): bump @sentry/integrations from 6.3.5 to 6.3.6 [`#1850`](https://github.com/opengovsg/FormSG/pull/1850)
- chore: bump version to 5.11.0 [`54b1958`](https://github.com/opengovsg/FormSG/commit/54b1958d0968e670ef145461d9d7859384d573ef)
- chore: bump version to v5.10.1 [`0442cd7`](https://github.com/opengovsg/FormSG/commit/0442cd72637019fb1e43bce5f8f5abe14ee79f8c)
- fix: allow for unknown keys in updateEndPage validator [`617d86a`](https://github.com/opengovsg/FormSG/commit/617d86a28910eec6ebd3249a2de636086429d6a6)

#### [v5.10.0](https://github.com/opengovsg/FormSG/compare/v5.9.0...v5.10.0)

> 11 May 2021

- fix(collaborator-modal/client/controller): bugfix for spinner ui [`#1858`](https://github.com/opengovsg/FormSG/pull/1858)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.6 to 1.4.7 [`#1853`](https://github.com/opengovsg/FormSG/pull/1853)
- fix(deps): bump @sentry/browser from 6.3.5 to 6.3.6 [`#1851`](https://github.com/opengovsg/FormSG/pull/1851)
- chore(deps-dev): bump @typescript-eslint/parser from 4.22.1 to 4.23.0 [`#1852`](https://github.com/opengovsg/FormSG/pull/1852)
- fix(deps): bump abortcontroller-polyfill from 1.7.1 to 1.7.3 [`#1823`](https://github.com/opengovsg/FormSG/pull/1823)
- fix: align joi validation types to schema [`#1800`](https://github.com/opengovsg/FormSG/pull/1800)
- chore(deps-dev): bump concurrently from 6.0.2 to 6.1.0 [`#1832`](https://github.com/opengovsg/FormSG/pull/1832)
- chore(deps-dev): bump @types/bcrypt from 3.0.1 to 5.0.0 [`#1830`](https://github.com/opengovsg/FormSG/pull/1830)
- chore(deps-dev): bump lint-staged from 10.5.4 to 11.0.0 [`#1827`](https://github.com/opengovsg/FormSG/pull/1827)
- chore(deps-dev): bump core-js from 3.12.0 to 3.12.1 [`#1829`](https://github.com/opengovsg/FormSG/pull/1829)
- chore(deps-dev): bump eslint from 7.25.0 to 7.26.0 [`#1828`](https://github.com/opengovsg/FormSG/pull/1828)
- fix(deps): bump aws-sdk from 2.901.0 to 2.903.0 [`#1826`](https://github.com/opengovsg/FormSG/pull/1826)
- chore(deps-dev): bump date-fns from 2.21.2 to 2.21.3 [`#1824`](https://github.com/opengovsg/FormSG/pull/1824)
- fix: speed up precommit hooks [`#1820`](https://github.com/opengovsg/FormSG/pull/1820)
- fix(deps): bump twilio from 3.61.0 to 3.62.0 [`#1818`](https://github.com/opengovsg/FormSG/pull/1818)
- chore(deps-dev): bump core-js from 3.11.3 to 3.12.0 [`#1817`](https://github.com/opengovsg/FormSG/pull/1817)
- fix(deps): bump aws-sdk from 2.900.0 to 2.901.0 [`#1816`](https://github.com/opengovsg/FormSG/pull/1816)
- feat(email-submission): separate error logging for db and state checks [`#1813`](https://github.com/opengovsg/FormSG/pull/1813)
- feat(admin-form): individual form field api  [`#1799`](https://github.com/opengovsg/FormSG/pull/1799)
- chore(deps-dev): bump @types/bluebird from 3.5.33 to 3.5.34 [`#1807`](https://github.com/opengovsg/FormSG/pull/1807)
- chore(deps-dev): bump @types/node from 14.14.43 to 14.14.44 [`#1805`](https://github.com/opengovsg/FormSG/pull/1805)
- fix(deps): bump aws-sdk from 2.899.0 to 2.900.0 [`#1809`](https://github.com/opengovsg/FormSG/pull/1809)
- chore(deps-dev): bump core-js from 3.11.2 to 3.11.3 [`#1808`](https://github.com/opengovsg/FormSG/pull/1808)
- chore(deps-dev): bump date-fns from 2.21.1 to 2.21.2 [`#1806`](https://github.com/opengovsg/FormSG/pull/1806)
- chore(deps-dev): bump ts-jest from 26.5.5 to 26.5.6 [`#1804`](https://github.com/opengovsg/FormSG/pull/1804)
- fix: remove Learn More link for MyInfo field limit [`#1802`](https://github.com/opengovsg/FormSG/pull/1802)
- refactor(adminform): update form collab [`#1744`](https://github.com/opengovsg/FormSG/pull/1744)
- chore: gitignore intellij files [`#1798`](https://github.com/opengovsg/FormSG/pull/1798)
- chore: merge v5.9.0 into develop [`#1797`](https://github.com/opengovsg/FormSG/pull/1797)
- refactor: extract update logic endpoint [`#1695`](https://github.com/opengovsg/FormSG/pull/1695)
- feat: add &lt;sg-govt-banner-component&gt; to top of public forms [`#1439`](https://github.com/opengovsg/FormSG/pull/1439)
- fix(deps): bump aws-sdk from 2.897.0 to 2.899.0 [`#1793`](https://github.com/opengovsg/FormSG/pull/1793)
- chore(deps-dev): bump @typescript-eslint/parser from 4.22.0 to 4.22.1 [`#1794`](https://github.com/opengovsg/FormSG/pull/1794)
- chore(deps-dev): bump @babel/preset-env from 7.14.0 to 7.14.1 [`#1795`](https://github.com/opengovsg/FormSG/pull/1795)
- fix(deps): bump convict from 6.0.1 to 6.1.0 [`#1792`](https://github.com/opengovsg/FormSG/pull/1792)
- fix(deps): bump libphonenumber-js from 1.9.16 to 1.9.17 [`#1791`](https://github.com/opengovsg/FormSG/pull/1791)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1790`](https://github.com/opengovsg/FormSG/pull/1790)
- feat(api-refactor): add specific update end page endpoint in server [`#1760`](https://github.com/opengovsg/FormSG/pull/1760)
- feat: move server.ts into src/app [`#1785`](https://github.com/opengovsg/FormSG/pull/1785)
- chore: bump version to v5.10.0 [`0615ce5`](https://github.com/opengovsg/FormSG/commit/0615ce5262fcdb65932ad6c9be9ee66503b0e949)

#### [v5.9.0](https://github.com/opengovsg/FormSG/compare/v5.8.0...v5.9.0)

> 4 May 2021

- fix: trigger digest cycle for delete logic [`#1787`](https://github.com/opengovsg/FormSG/pull/1787)
- fix: allow commas in email confirmation sender [`#1782`](https://github.com/opengovsg/FormSG/pull/1782)
- chore(deps-dev): bump core-js from 3.11.1 to 3.11.2 [`#1780`](https://github.com/opengovsg/FormSG/pull/1780)
- fix(deps): bump fp-ts from 2.10.4 to 2.10.5 [`#1781`](https://github.com/opengovsg/FormSG/pull/1781)
- fix(deps): bump @sentry/integrations from 6.3.4 to 6.3.5 [`#1774`](https://github.com/opengovsg/FormSG/pull/1774)
- chore(deps-dev): bump @babel/core from 7.13.16 to 7.14.0 [`#1772`](https://github.com/opengovsg/FormSG/pull/1772)
- chore(deps-dev): bump stylelint from 13.13.0 to 13.13.1 [`#1775`](https://github.com/opengovsg/FormSG/pull/1775)
- fix(deps): bump aws-sdk from 2.895.0 to 2.897.0 [`#1776`](https://github.com/opengovsg/FormSG/pull/1776)
- fix(deps): bump @sentry/browser from 6.3.4 to 6.3.5 [`#1773`](https://github.com/opengovsg/FormSG/pull/1773)
- fix(deps): bump @babel/runtime from 7.13.17 to 7.14.0 [`#1771`](https://github.com/opengovsg/FormSG/pull/1771)
- fix(deps): bump helmet from 4.5.0 to 4.6.0 [`#1770`](https://github.com/opengovsg/FormSG/pull/1770)
- chore(deps-dev): bump @babel/preset-env from 7.13.15 to 7.14.0 [`#1769`](https://github.com/opengovsg/FormSG/pull/1769)
- fix(deps): bump @sentry/integrations from 6.3.3 to 6.3.4 [`#1765`](https://github.com/opengovsg/FormSG/pull/1765)
- fix(deps): bump nodemailer from 6.5.0 to 6.6.0 [`#1767`](https://github.com/opengovsg/FormSG/pull/1767)
- fix(deps): bump aws-sdk from 2.894.0 to 2.895.0 [`#1766`](https://github.com/opengovsg/FormSG/pull/1766)
- fix(deps): bump @sentry/browser from 6.3.3 to 6.3.4 [`#1764`](https://github.com/opengovsg/FormSG/pull/1764)
- test(integration): integration tests for /validate endpoint [`#1740`](https://github.com/opengovsg/FormSG/pull/1740)
- feat(api-refactor): implement specific delete form field api [`#1731`](https://github.com/opengovsg/FormSG/pull/1731)
- fix(deps): bump @sentry/browser from 6.3.1 to 6.3.3 [`#1754`](https://github.com/opengovsg/FormSG/pull/1754)
- refactor(api): collapse /validate into single endpoint [`#1725`](https://github.com/opengovsg/FormSG/pull/1725)
- chore(deps-dev): bump core-js from 3.11.0 to 3.11.1 [`#1758`](https://github.com/opengovsg/FormSG/pull/1758)
- chore(deps-dev): bump @types/node from 14.14.41 to 14.14.43 [`#1757`](https://github.com/opengovsg/FormSG/pull/1757)
- fix(deps): bump aws-sdk from 2.893.0 to 2.894.0 [`#1756`](https://github.com/opengovsg/FormSG/pull/1756)
- fix(deps): bump @sentry/integrations from 6.3.1 to 6.3.3 [`#1755`](https://github.com/opengovsg/FormSG/pull/1755)
- chore: merge v5.8.0 into develop [`#1751`](https://github.com/opengovsg/FormSG/pull/1751)
- chore: bump version to 5.9.0 [`6d6e475`](https://github.com/opengovsg/FormSG/commit/6d6e475c417cfb5efacb203888b0f296159d8ac1)

#### [v5.8.0](https://github.com/opengovsg/FormSG/compare/v5.7.1...v5.8.0)

> 28 April 2021

- feat: update form guide links to go links [`#1750`](https://github.com/opengovsg/FormSG/pull/1750)
- chore(mergify): remove 0 check failure condition [`#1748`](https://github.com/opengovsg/FormSG/pull/1748)
- fix(deps): bump aws-sdk from 2.892.0 to 2.893.0 [`#1745`](https://github.com/opengovsg/FormSG/pull/1745)
- feat: show highlights only if prefill is provided in url [`#1742`](https://github.com/opengovsg/FormSG/pull/1742)
- fix: clone field to save before removing myinfo field info [`#1741`](https://github.com/opengovsg/FormSG/pull/1741)
- fix: convert form field responses to field class  [`#1739`](https://github.com/opengovsg/FormSG/pull/1739)
- refactor(test): integration and unit tests for redirect  [`#1728`](https://github.com/opengovsg/FormSG/pull/1728)
- feat: prefill mainstream launch [`#1702`](https://github.com/opengovsg/FormSG/pull/1702)
- fix: update MyInfo field count correctly, show correct error [`#1738`](https://github.com/opengovsg/FormSG/pull/1738)
- refactor: use shared DateSelectedValidation enum instead of DATE_VALIDATION_OPTIONS object [`#1724`](https://github.com/opengovsg/FormSG/pull/1724)
- feat(api-refactor): implement specific reorder field api [`#1726`](https://github.com/opengovsg/FormSG/pull/1726)
- chore(deps-dev): bump @types/jest from 26.0.22 to 26.0.23 [`#1735`](https://github.com/opengovsg/FormSG/pull/1735)
- chore(deps-dev): bump eslint-plugin-jest from 24.3.5 to 24.3.6 [`#1734`](https://github.com/opengovsg/FormSG/pull/1734)
- feat(client): log client form reCAPTCHA failure to GA [`#1684`](https://github.com/opengovsg/FormSG/pull/1684)
- feat(spcp): raise sp cookie max age to 3 hrs [`#1727`](https://github.com/opengovsg/FormSG/pull/1727)
- feat(api): collapse spcp/myinfo redirect endpoint to new endpoint [`#1672`](https://github.com/opengovsg/FormSG/pull/1672)
- feat: Add a limit for the number of MyInfo fields that can be added [`#1664`](https://github.com/opengovsg/FormSG/pull/1664)
- build(deps): bump mockpass and spcp-auth-client [`#1723`](https://github.com/opengovsg/FormSG/pull/1723)
- fix: show correct error message for e-service ID validation [`#1722`](https://github.com/opengovsg/FormSG/pull/1722)
- fix(deps): bump @sentry/browser from 6.3.0 to 6.3.1 [`#1719`](https://github.com/opengovsg/FormSG/pull/1719)
- chore(deps-dev): bump eslint-config-prettier from 8.2.0 to 8.3.0 [`#1716`](https://github.com/opengovsg/FormSG/pull/1716)
- chore(deps-dev): bump stylelint-config-standard from 21.0.0 to 22.0.0 [`#1720`](https://github.com/opengovsg/FormSG/pull/1720)
- fix(deps): bump @sentry/integrations from 6.3.0 to 6.3.1 [`#1718`](https://github.com/opengovsg/FormSG/pull/1718)
- chore(deps-dev): bump eslint from 7.24.0 to 7.25.0 [`#1717`](https://github.com/opengovsg/FormSG/pull/1717)
- chore(deps-dev): bump stylelint from 13.12.0 to 13.13.0 [`#1715`](https://github.com/opengovsg/FormSG/pull/1715)
- fix(deps): bump aws-sdk from 2.890.0 to 2.892.0 [`#1714`](https://github.com/opengovsg/FormSG/pull/1714)
- fix(deps): bump twilio from 3.60.0 to 3.61.0 [`#1711`](https://github.com/opengovsg/FormSG/pull/1711)
- fix(deps): bump aws-sdk from 2.889.0 to 2.890.0 [`#1710`](https://github.com/opengovsg/FormSG/pull/1710)
- chore(deps-dev): bump core-js from 3.10.2 to 3.11.0 [`#1709`](https://github.com/opengovsg/FormSG/pull/1709)
- chore: merge v5.7.1 into develop [`#1707`](https://github.com/opengovsg/FormSG/pull/1707)
- chore(admin-forms-routes): remove duplicate logic route endpoint [`#1703`](https://github.com/opengovsg/FormSG/pull/1703)
- fix(mongoose): use official discriminator definitions [`#1704`](https://github.com/opengovsg/FormSG/pull/1704)
- fix: sync email field state between hasAllowedEmailDomains and allowedEmailDomains [`#1697`](https://github.com/opengovsg/FormSG/pull/1697)
- refactor(preview-api): duplicate adminform presign endpoints for /api/v3 [`#1644`](https://github.com/opengovsg/FormSG/pull/1644)
- fix: remove verified prefix on blank verified fields [`#1701`](https://github.com/opengovsg/FormSG/pull/1701)
- feat(webhooks): streamline webhook response data [`#1696`](https://github.com/opengovsg/FormSG/pull/1696)
- fix(deps): bump @babel/runtime from 7.13.16 to 7.13.17 [`#1700`](https://github.com/opengovsg/FormSG/pull/1700)
- refactor: Extract delete logic endpoint [`#1586`](https://github.com/opengovsg/FormSG/pull/1586)
- refactor(preview-api): duplicate adminform preview endpoints for /api/v3 [`#1643`](https://github.com/opengovsg/FormSG/pull/1643)
- feat(api-refactor): implement specific create field api [`#1671`](https://github.com/opengovsg/FormSG/pull/1671)
- feat(api-refactor): add specific API for updating of single form field [`#1640`](https://github.com/opengovsg/FormSG/pull/1640)
- fix(deps): bump @sentry/integrations from 6.2.5 to 6.3.0 [`#1690`](https://github.com/opengovsg/FormSG/pull/1690)
- chore(deps-dev): bump @babel/core from 7.13.15 to 7.13.16 [`#1692`](https://github.com/opengovsg/FormSG/pull/1692)
- fix(deps): bump aws-sdk from 2.888.0 to 2.889.0 [`#1691`](https://github.com/opengovsg/FormSG/pull/1691)
- fix(deps): bump @babel/runtime from 7.13.10 to 7.13.16 [`#1689`](https://github.com/opengovsg/FormSG/pull/1689)
- fix(deps): bump validator from 13.5.2 to 13.6.0 [`#1688`](https://github.com/opengovsg/FormSG/pull/1688)
- fix(deps): bump @sentry/browser from 6.2.5 to 6.3.0 [`#1687`](https://github.com/opengovsg/FormSG/pull/1687)
- fix(deps): bump fp-ts from 2.10.3 to 2.10.4 [`#1686`](https://github.com/opengovsg/FormSG/pull/1686)
- refactor: shard public forms router [`#1669`](https://github.com/opengovsg/FormSG/pull/1669)
- feat(admin-forms): implement retrieval of form settings [`#1633`](https://github.com/opengovsg/FormSG/pull/1633)
- refactor: migrate submissions metadata [`#1651`](https://github.com/opengovsg/FormSG/pull/1651)
- build: merge release 5.7.0 into develop [`#1681`](https://github.com/opengovsg/FormSG/pull/1681)
- chore: bump version to 5.8.0 [`368f774`](https://github.com/opengovsg/FormSG/commit/368f7746abdacb698e5b2c82a4388e1999032d08)

#### [v5.7.1](https://github.com/opengovsg/FormSG/compare/v5.7.0...v5.7.1)

> 22 April 2021

- chore: bump version to v5.7.1 [`5d977c2`](https://github.com/opengovsg/FormSG/commit/5d977c20663cfa9ecae91bdec5509241f8a7550d)
- fix: correctly check Singpass title for error [`25a5ab5`](https://github.com/opengovsg/FormSG/commit/25a5ab527231b4bee04edf64a0f2f3782f1f5f3c)

#### [v5.7.0](https://github.com/opengovsg/FormSG/compare/v5.6.1...v5.7.0)

> 20 April 2021

- fix: loosen validation for sg home numbers [`#1663`](https://github.com/opengovsg/FormSG/pull/1663)
- chore(deps-dev): bump core-js from 3.10.1 to 3.10.2 [`#1678`](https://github.com/opengovsg/FormSG/pull/1678)
- fix(deps): bump fp-ts from 2.10.2 to 2.10.3 [`#1677`](https://github.com/opengovsg/FormSG/pull/1677)
- test: fix possibly flaky test by assigning constant to date [`#1668`](https://github.com/opengovsg/FormSG/pull/1668)
- refactor(admin-form-api): duplicate adminform form endpoints for /api/v3i [`#1635`](https://github.com/opengovsg/FormSG/pull/1635)
- fix(deps): bump helmet from 4.4.1 to 4.5.0 [`#1665`](https://github.com/opengovsg/FormSG/pull/1665)
- chore(deps-dev): bump jest-mock-axios from 4.3.0 to 4.4.0 [`#1667`](https://github.com/opengovsg/FormSG/pull/1667)
- chore(deps-dev): bump date-fns from 2.21.0 to 2.21.1 [`#1662`](https://github.com/opengovsg/FormSG/pull/1662)
- chore(deps-dev): bump @types/node from 14.14.37 to 14.14.41 [`#1657`](https://github.com/opengovsg/FormSG/pull/1657)
- refactor(email-submission/controller): refactored email submission  [`#1594`](https://github.com/opengovsg/FormSG/pull/1594)
- fix(deps): bump aws-sdk from 2.886.0 to 2.888.0 [`#1656`](https://github.com/opengovsg/FormSG/pull/1656)
- fix(deps): bump opossum from 6.0.0 to 6.0.1 [`#1658`](https://github.com/opengovsg/FormSG/pull/1658)
- fix: jest memory leak [`#1659`](https://github.com/opengovsg/FormSG/pull/1659)
- chore(deps-dev): bump eslint-plugin-prettier from 3.3.1 to 3.4.0 [`#1661`](https://github.com/opengovsg/FormSG/pull/1661)
- chore(deps-dev): bump csv-parse from 4.15.3 to 4.15.4 [`#1660`](https://github.com/opengovsg/FormSG/pull/1660)
- fix(deps): bump fp-ts from 2.10.0 to 2.10.2 [`#1653`](https://github.com/opengovsg/FormSG/pull/1653)
- chore(deps-dev): bump ts-jest from 26.5.4 to 26.5.5 [`#1654`](https://github.com/opengovsg/FormSG/pull/1654)
- chore: merge release v5.6.1 back to develop [`#1650`](https://github.com/opengovsg/FormSG/pull/1650)
- refactor(PublicFormRoutes): duplicate /publicform to /api/v3 endpoints [`#1588`](https://github.com/opengovsg/FormSG/pull/1588)
- refactor: migrate GET /submission to new endpt [`#1645`](https://github.com/opengovsg/FormSG/pull/1645)
- fix(deps): bump fp-ts from 2.9.5 to 2.10.0 [`#1646`](https://github.com/opengovsg/FormSG/pull/1646)
- fix(deps): bump aws-sdk from 2.885.0 to 2.886.0 [`#1648`](https://github.com/opengovsg/FormSG/pull/1648)
- chore(deps-dev): bump date-fns from 2.20.3 to 2.21.0 [`#1649`](https://github.com/opengovsg/FormSG/pull/1649)
- refactor: duplicate adminform submissions to /api/v3 endpoint [`#1641`](https://github.com/opengovsg/FormSG/pull/1641)
- chore(deps-dev): bump concurrently from 6.0.1 to 6.0.2 [`#1638`](https://github.com/opengovsg/FormSG/pull/1638)
- chore(deps-dev): bump eslint-config-prettier from 8.1.0 to 8.2.0 [`#1639`](https://github.com/opengovsg/FormSG/pull/1639)
- chore(deps-dev): bump date-fns from 2.20.2 to 2.20.3 [`#1637`](https://github.com/opengovsg/FormSG/pull/1637)
- fix(deps): bump aws-sdk from 2.884.0 to 2.885.0 [`#1636`](https://github.com/opengovsg/FormSG/pull/1636)
- chore: merge release v5.6.0 back to develop [`#1632`](https://github.com/opengovsg/FormSG/pull/1632)
-  refactor(feedback-api): duplicate adminform feedback endpoints for /api/v3 [`#1589`](https://github.com/opengovsg/FormSG/pull/1589)
- refactor(frontend-api): duplicate frontend client endpoints to new /api/v3 router [`#1574`](https://github.com/opengovsg/FormSG/pull/1574)
- chore: bump version to 5.7.0 [`6f91f00`](https://github.com/opengovsg/FormSG/commit/6f91f0027dbe90289e083d533e90634018798b83)
- fix: merge conflict from merging with develop [`9f0930e`](https://github.com/opengovsg/FormSG/commit/9f0930e6665a5e635fe6187e031c3c5ea50dfc41)

#### [v5.6.1](https://github.com/opengovsg/FormSG/compare/v5.6.0...v5.6.1)

> 13 April 2021

- test(AdminFormRoutes): test for equal start and end dates validation [`2d81ff4`](https://github.com/opengovsg/FormSG/commit/2d81ff4a4573a70a698596f5ac2ec1a4c5139b27)
- chore: bump version to v5.6.1 [`c640dd1`](https://github.com/opengovsg/FormSG/commit/c640dd1e8c219f5293f36fff18f57881ae1ded73)
- fix: use Joi.date.min() instead of Joi.date.greater() for date range [`864561c`](https://github.com/opengovsg/FormSG/commit/864561c129bebd24cfd7dca2851106066141a780)

#### [v5.6.0](https://github.com/opengovsg/FormSG/compare/v5.5.1...v5.6.0)

> 13 April 2021

- fix: call correct user update emergency contact endpoint [`#1631`](https://github.com/opengovsg/FormSG/pull/1631)
- fix(deps): bump winston-cloudwatch from 2.5.1 to 2.5.2 [`#1626`](https://github.com/opengovsg/FormSG/pull/1626)
- chore(deps-dev): bump @typescript-eslint/parser from 4.21.0 to 4.22.0 [`#1627`](https://github.com/opengovsg/FormSG/pull/1627)
- chore(deps-dev): bump date-fns from 2.20.1 to 2.20.2 [`#1628`](https://github.com/opengovsg/FormSG/pull/1628)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1625`](https://github.com/opengovsg/FormSG/pull/1625)
- chore(deps-dev): bump typescript from 4.1.5 to 4.2.4 [`#1624`](https://github.com/opengovsg/FormSG/pull/1624)
- chore: disable no-await-without-trycatch in backend [`#1623`](https://github.com/opengovsg/FormSG/pull/1623)
- refactor(admin-form/controller): changed if-else in admin-form controller into chains [`#1622`](https://github.com/opengovsg/FormSG/pull/1622)
- test: fix flaky form feedback test [`#1620`](https://github.com/opengovsg/FormSG/pull/1620)
- Test: publicform integration tests [`#1572`](https://github.com/opengovsg/FormSG/pull/1572)
- refactor: Minor cleanup to avoid using res.locals [`#1621`](https://github.com/opengovsg/FormSG/pull/1621)
- refactor(misc-api): duplicate misc endpoints to new /api/v3 router [`#1573`](https://github.com/opengovsg/FormSG/pull/1573)
- chore: rearrange directory structure [`#1606`](https://github.com/opengovsg/FormSG/pull/1606)
- chore: uninstall sinon and ts-mock-imports (forreal) [`#1611`](https://github.com/opengovsg/FormSG/pull/1611)
- chore: merge release v5.5.1 back to develop [`#1612`](https://github.com/opengovsg/FormSG/pull/1612)
- chore(deps-dev): bump @types/bcrypt from 3.0.0 to 3.0.1 [`#1619`](https://github.com/opengovsg/FormSG/pull/1619)
- chore(deps-dev): bump eslint from 7.23.0 to 7.24.0 [`#1613`](https://github.com/opengovsg/FormSG/pull/1613)
- fix(deps): bump web-streams-polyfill from 3.0.2 to 3.0.3 [`#1618`](https://github.com/opengovsg/FormSG/pull/1618)
- fix(deps): bump aws-sdk from 2.883.0 to 2.884.0 [`#1615`](https://github.com/opengovsg/FormSG/pull/1615)
- chore(deps-dev): bump date-fns from 2.20.0 to 2.20.1 [`#1617`](https://github.com/opengovsg/FormSG/pull/1617)
- chore(deps-dev): bump eslint-plugin-jest from 24.3.4 to 24.3.5 [`#1616`](https://github.com/opengovsg/FormSG/pull/1616)
- fix(deps): bump winston-cloudwatch from 2.5.0 to 2.5.1 [`#1614`](https://github.com/opengovsg/FormSG/pull/1614)
- chore(deps-dev): bump date-fns from 2.19.0 to 2.20.0 [`#1607`](https://github.com/opengovsg/FormSG/pull/1607)
- chore(deps-dev): bump core-js from 3.9.1 to 3.10.1 [`#1608`](https://github.com/opengovsg/FormSG/pull/1608)
- chore(deps-dev): bump @babel/preset-env from 7.13.12 to 7.13.15 [`#1599`](https://github.com/opengovsg/FormSG/pull/1599)
- fix(deps): bump aws-sdk from 2.882.0 to 2.883.0 [`#1609`](https://github.com/opengovsg/FormSG/pull/1609)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#1602`](https://github.com/opengovsg/FormSG/pull/1602)
- fix(deps): bump twilio from 3.59.0 to 3.60.0 [`#1601`](https://github.com/opengovsg/FormSG/pull/1601)
- chore(deps-dev): bump @babel/core from 7.13.14 to 7.13.15 [`#1600`](https://github.com/opengovsg/FormSG/pull/1600)
- test: fix flakiness (again) by hardcoding created dates [`#1604`](https://github.com/opengovsg/FormSG/pull/1604)
- refactor: remove typecasts and non-null assertions [`#1596`](https://github.com/opengovsg/FormSG/pull/1596)
- refactor: migrate public routes to TypeScript [`#1595`](https://github.com/opengovsg/FormSG/pull/1595)
- refactor: convert Bounce module to use neverthrow [`#1591`](https://github.com/opengovsg/FormSG/pull/1591)
- fix: clear current worker pool on download [`#1590`](https://github.com/opengovsg/FormSG/pull/1590)
- feat: migrate EncryptSubmissionRouter to own router, remove unused forms.server.controller, remove jasmine [`#1592`](https://github.com/opengovsg/FormSG/pull/1592)
- refactor: migrate frontend routes and google analytics factory to ts [`#1405`](https://github.com/opengovsg/FormSG/pull/1405)
- refactor: update getPublicForm endpoint to typescript [`#1398`](https://github.com/opengovsg/FormSG/pull/1398)
- refactor: collapse email preview submission middleware [`#1561`](https://github.com/opengovsg/FormSG/pull/1561)
- refactor: collapse encrypt preview submission middleware [`#1554`](https://github.com/opengovsg/FormSG/pull/1554)
- test: migrate logic.spec from javascript to typescript [`#1587`](https://github.com/opengovsg/FormSG/pull/1587)
- test: migrate file-validation util tests to TypeScript [`#1578`](https://github.com/opengovsg/FormSG/pull/1578)
- fix(deps): bump aws-sdk from 2.880.0 to 2.882.0 [`#1585`](https://github.com/opengovsg/FormSG/pull/1585)
- chore(deps-dev): bump testcafe from 1.13.0 to 1.14.0 [`#1580`](https://github.com/opengovsg/FormSG/pull/1580)
- fix: /adminform integration tests being flakey by loosening some checks [`#1584`](https://github.com/opengovsg/FormSG/pull/1584)
- ref: migrate (most) /adminform endpoints to TypeScript, add integration tests [`#1567`](https://github.com/opengovsg/FormSG/pull/1567)
- fix: convert bigint to string, not number to avoid losing fidelity [`#1577`](https://github.com/opengovsg/FormSG/pull/1577)
- fix(test): use app import instead of dist import [`#1576`](https://github.com/opengovsg/FormSG/pull/1576)
- refactor: migrate admin-console client service to ts [`#1531`](https://github.com/opengovsg/FormSG/pull/1531)
- refactor: Refactor attachment upload into a service [`#1547`](https://github.com/opengovsg/FormSG/pull/1547)
- refactor(user-api): duplicate user endpoints to new /api/v3 router [`#1553`](https://github.com/opengovsg/FormSG/pull/1553)
- fix(deps): bump aws-sdk from 2.879.0 to 2.880.0 [`#1570`](https://github.com/opengovsg/FormSG/pull/1570)
- fix(deps): bump libphonenumber-js from 1.9.14 to 1.9.16 [`#1569`](https://github.com/opengovsg/FormSG/pull/1569)
- chore(deps-dev): bump concurrently from 6.0.0 to 6.0.1 [`#1568`](https://github.com/opengovsg/FormSG/pull/1568)
- refactor(webhook-services): migrate webhook services to neverthrow [`#1529`](https://github.com/opengovsg/FormSG/pull/1529)
- build: merge Release 5.5.0 into develop [`#1566`](https://github.com/opengovsg/FormSG/pull/1566)
- [Snyk] Security upgrade mongoose from 5.11.10 to 5.12.3 [`#1538`](https://github.com/opengovsg/FormSG/pull/1538)
- ref(auth-api): duplicate auth endpoints to new /api/v3 router [`#1551`](https://github.com/opengovsg/FormSG/pull/1551)
- chore: add createReqMeta to verification module logging [`#1562`](https://github.com/opengovsg/FormSG/pull/1562)
- chore(deps-dev): bump @typescript-eslint/parser from 4.20.0 to 4.21.0 [`#1558`](https://github.com/opengovsg/FormSG/pull/1558)
- chore(deps-dev): bump ngrok from 4.0.0 to 4.0.1 [`#1560`](https://github.com/opengovsg/FormSG/pull/1560)
- chore(deps-dev): bump eslint-plugin-jest from 24.3.3 to 24.3.4 [`#1559`](https://github.com/opengovsg/FormSG/pull/1559)
- chore(deps-dev): bump @types/mongodb from 3.6.10 to 3.6.12 [`#1557`](https://github.com/opengovsg/FormSG/pull/1557)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1556`](https://github.com/opengovsg/FormSG/pull/1556)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.4 to 1.4.5 [`#1555`](https://github.com/opengovsg/FormSG/pull/1555)
- refactor(corppass-ui): make ui changes for corppass [`#1533`](https://github.com/opengovsg/FormSG/pull/1533)
- chore: bump version to v5.6.0 [`c4724a9`](https://github.com/opengovsg/FormSG/commit/c4724a9f64c6dd5cb134dd46ceae8ab6a736dbec)

#### [v5.5.1](https://github.com/opengovsg/FormSG/compare/v5.5.0...v5.5.1)

> 9 April 2021

- refactor(corppass-ui): make ui changes for corppass [`#1533`](https://github.com/opengovsg/FormSG/pull/1533)
- chore: bump version to v5.5.1 [`aca5c20`](https://github.com/opengovsg/FormSG/commit/aca5c20e2b3245163cdc9aa4fcc2d3e0df9a77f3)

#### [v5.5.0](https://github.com/opengovsg/FormSG/compare/v5.4.0...v5.5.0)

> 6 April 2021

- [Snyk] Security upgrade mongoose from 5.11.10 to 5.12.3 [`#1538`](https://github.com/opengovsg/FormSG/pull/1538)
- ref(auth-api): duplicate auth endpoints to new /api/v3 router [`#1551`](https://github.com/opengovsg/FormSG/pull/1551)
- chore: add createReqMeta to verification module logging [`#1562`](https://github.com/opengovsg/FormSG/pull/1562)
- chore(deps-dev): bump @typescript-eslint/parser from 4.20.0 to 4.21.0 [`#1558`](https://github.com/opengovsg/FormSG/pull/1558)
- chore(deps-dev): bump ngrok from 4.0.0 to 4.0.1 [`#1560`](https://github.com/opengovsg/FormSG/pull/1560)
- chore(deps-dev): bump eslint-plugin-jest from 24.3.3 to 24.3.4 [`#1559`](https://github.com/opengovsg/FormSG/pull/1559)
- chore(deps-dev): bump @types/mongodb from 3.6.10 to 3.6.12 [`#1557`](https://github.com/opengovsg/FormSG/pull/1557)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1556`](https://github.com/opengovsg/FormSG/pull/1556)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.4 to 1.4.5 [`#1555`](https://github.com/opengovsg/FormSG/pull/1555)
- chore(deps): remove nodemailer-direct-transport, not used [`#1550`](https://github.com/opengovsg/FormSG/pull/1550)
- refactor: convert submission limit service function to ResultAsync [`#1539`](https://github.com/opengovsg/FormSG/pull/1539)
- fix(deps): bump aws-sdk from 2.877.0 to 2.879.0 [`#1549`](https://github.com/opengovsg/FormSG/pull/1549)
- chore(deps-dev): bump eslint-plugin-jest from 24.3.2 to 24.3.3 [`#1548`](https://github.com/opengovsg/FormSG/pull/1548)
- fix(deps): bump @sentry/browser from 6.2.4 to 6.2.5 [`#1545`](https://github.com/opengovsg/FormSG/pull/1545)
- fix(deps): bump aws-sdk from 2.876.0 to 2.877.0 [`#1546`](https://github.com/opengovsg/FormSG/pull/1546)
- fix(deps): bump @sentry/integrations from 6.2.4 to 6.2.5 [`#1543`](https://github.com/opengovsg/FormSG/pull/1543)
- chore: merge release 5.4.1 back to develop [`#1542`](https://github.com/opengovsg/FormSG/pull/1542)
- ref: collapse middlewares of GET /adminform/submissions/metadata route [`#1526`](https://github.com/opengovsg/FormSG/pull/1526)
- ref: collapse middlewares of GET /:formId/adminform/submissions route [`#1530`](https://github.com/opengovsg/FormSG/pull/1530)
- fix(deps): bump aws-sdk from 2.874.0 to 2.876.0 [`#1527`](https://github.com/opengovsg/FormSG/pull/1527)
- fix(deps): bump @sentry/browser from 6.2.3 to 6.2.4 [`#1525`](https://github.com/opengovsg/FormSG/pull/1525)
- fix(deps): bump @sentry/integrations from 6.2.3 to 6.2.4 [`#1523`](https://github.com/opengovsg/FormSG/pull/1523)
- refactor: use neverthrow in /:transactionId/otp/verify [`#1455`](https://github.com/opengovsg/FormSG/pull/1455)
- chore: merge v5.4.0 into develop [`#1505`](https://github.com/opengovsg/FormSG/pull/1505)
- build: release v5.4.0 [`#1493`](https://github.com/opengovsg/FormSG/pull/1493)
- refactor: use neverthrow in /:transactionId/otp (part 5) [`#1454`](https://github.com/opengovsg/FormSG/pull/1454)
- refactor: use neverthrow in /:transactionId/reset (part 4) [`#1453`](https://github.com/opengovsg/FormSG/pull/1453)
- refactor: use neverthrow in /transaction (part 3) [`#1452`](https://github.com/opengovsg/FormSG/pull/1452)
- chore(deps-dev): bump husky from 5.2.0 to 6.0.0 [`#1477`](https://github.com/opengovsg/FormSG/pull/1477)
- chore(deps-dev): bump ngrok from 3.4.1 to 4.0.0 [`#1469`](https://github.com/opengovsg/FormSG/pull/1469)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1480`](https://github.com/opengovsg/FormSG/pull/1480)
- refactor: Migrate the rest of the filters to handleEncryptedSubmission [`#1474`](https://github.com/opengovsg/FormSG/pull/1474)
- chore(deps-dev): bump @typescript-eslint/parser from 4.19.0 to 4.20.0 [`#1479`](https://github.com/opengovsg/FormSG/pull/1479)
- chore(deps-dev): bump @babel/core from 7.13.13 to 7.13.14 [`#1478`](https://github.com/opengovsg/FormSG/pull/1478)
- refactor: use neverthrow in /transaction/:transactionId [`#1451`](https://github.com/opengovsg/FormSG/pull/1451)
- build: release v5.3.0 [`#1430`](https://github.com/opengovsg/FormSG/pull/1430)
- build: release v5.2.0 [`#1381`](https://github.com/opengovsg/FormSG/pull/1381)
- build: release 5.1.0 [`#1337`](https://github.com/opengovsg/FormSG/pull/1337)
- build: release 5.0.4 - undefined checks for MyInfo address fields [`#1249`](https://github.com/opengovsg/FormSG/pull/1249)
- build: Release v5.0.3 - protect against registered address field type bug [`#1247`](https://github.com/opengovsg/FormSG/pull/1247)
- chore: bump version to 5.5.0 [`a6ce485`](https://github.com/opengovsg/FormSG/commit/a6ce4855df4aa9d4a59848f78631c69c954c3206)
- build: release 5.4.1 - server to respond with status code if storage mode form is archived [`7fb57ad`](https://github.com/opengovsg/FormSG/commit/7fb57ad56629862daa2fb2d0a490bbed4b6e139e)
- fix: server to respond with status code if storage mode form is archived [`91551a9`](https://github.com/opengovsg/FormSG/commit/91551a936de5c09b3193689b65929697ae2e6108)

#### [v5.4.0](https://github.com/opengovsg/FormSG/compare/v5.3.0...v5.4.0)

> 30 March 2021

- refactor: remove unnecessary field validator JS tests in favour of TS tests [`#1475`](https://github.com/opengovsg/FormSG/pull/1475)
- feat: revert custom code for CorpPass cloud migration [`#1476`](https://github.com/opengovsg/FormSG/pull/1476)
- refactor: migrate field validator tests to typescript [`#1444`](https://github.com/opengovsg/FormSG/pull/1444)
- refactor: remove deprecated analytics API endpoints [`#1427`](https://github.com/opengovsg/FormSG/pull/1427)
- chore: take csv and attachments download out of beta [`#1466`](https://github.com/opengovsg/FormSG/pull/1466)
- feat: remove adminform passThroughFeedback [`#1298`](https://github.com/opengovsg/FormSG/pull/1298)
- chore(deps-dev): bump eslint from 7.22.0 to 7.23.0 [`#1473`](https://github.com/opengovsg/FormSG/pull/1473)
- chore(deps-dev): bump mockdate from 3.0.4 to 3.0.5 [`#1472`](https://github.com/opengovsg/FormSG/pull/1472)
- chore(deps-dev): bump @types/node from 14.14.35 to 14.14.37 [`#1471`](https://github.com/opengovsg/FormSG/pull/1471)
- chore(deps-dev): bump @types/jest from 26.0.21 to 26.0.22 [`#1470`](https://github.com/opengovsg/FormSG/pull/1470)
- fix(deps): bump aws-sdk from 2.871.0 to 2.874.0 [`#1468`](https://github.com/opengovsg/FormSG/pull/1468)
- chore(deps-dev): bump @babel/core from 7.13.10 to 7.13.13 [`#1467`](https://github.com/opengovsg/FormSG/pull/1467)
- refactor: Migrate 3 more filters to handleEncryptedSubmission [`#1420`](https://github.com/opengovsg/FormSG/pull/1420)
- refactor: move Verification files together (part 1) [`#1450`](https://github.com/opengovsg/FormSG/pull/1450)
- fix(deps): bump twilio from 3.58.0 to 3.59.0 [`#1465`](https://github.com/opengovsg/FormSG/pull/1465)
- fix(deps): bump aws-sdk from 2.870.0 to 2.871.0 [`#1464`](https://github.com/opengovsg/FormSG/pull/1464)
- feat: add samesite GA cookie property to enable GA in iframe [`#1463`](https://github.com/opengovsg/FormSG/pull/1463)
- chore: copy changes [`#1408`](https://github.com/opengovsg/FormSG/pull/1408)
- fix: shortened sms otp copy for accessibility [`#1461`](https://github.com/opengovsg/FormSG/pull/1461)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1448`](https://github.com/opengovsg/FormSG/pull/1448)
- chore(deps-dev): bump mockdate from 3.0.3 to 3.0.4 [`#1458`](https://github.com/opengovsg/FormSG/pull/1458)
- fix(deps): bump connect-mongo from 4.4.0 to 4.4.1 [`#1459`](https://github.com/opengovsg/FormSG/pull/1459)
- chore(deps-dev): bump testcafe from 1.12.0 to 1.13.0 [`#1460`](https://github.com/opengovsg/FormSG/pull/1460)
- chore(deps-dev): bump @babel/preset-env from 7.13.10 to 7.13.12 [`#1457`](https://github.com/opengovsg/FormSG/pull/1457)
- build: fix mergify config [`#1456`](https://github.com/opengovsg/FormSG/pull/1456)
- fix(deps): bump aws-sdk from 2.866.0 to 2.870.0 [`#1449`](https://github.com/opengovsg/FormSG/pull/1449)
- chore(deps-dev): bump husky from 5.1.3 to 5.2.0 [`#1447`](https://github.com/opengovsg/FormSG/pull/1447)
- chore(deps-dev): bump @typescript-eslint/parser from 4.18.0 to 4.19.0 [`#1433`](https://github.com/opengovsg/FormSG/pull/1433)
- fix(deps): bump @sentry/browser from 6.2.2 to 6.2.3 [`#1422`](https://github.com/opengovsg/FormSG/pull/1422)
- ref: collapse middlewares of /adminform/submissions/download [`#1442`](https://github.com/opengovsg/FormSG/pull/1442)
- chore(deps-dev): bump sinon from 9.2.4 to 10.0.0 [`#1429`](https://github.com/opengovsg/FormSG/pull/1429)
- refactor: display verification error message if present [`#1443`](https://github.com/opengovsg/FormSG/pull/1443)
- chore: merge release v5.3.0 back to develop [`#1436`](https://github.com/opengovsg/FormSG/pull/1436)
- feat: remove isTemplate validation on duplicate template api [`#1432`](https://github.com/opengovsg/FormSG/pull/1432)
- refactor: migrate table validator to typescript [`#1316`](https://github.com/opengovsg/FormSG/pull/1316)
- chore: bump version to 5.4.0 [`b9d1732`](https://github.com/opengovsg/FormSG/commit/b9d17329d4fc26d551c3710ba678eaafa0e01e60)

#### [v5.3.0](https://github.com/opengovsg/FormSG/compare/v5.2.0...v5.3.0)

> 23 March 2021

- fix(deps): bump celebrate from 13.0.4 to 14.0.0 [`#1423`](https://github.com/opengovsg/FormSG/pull/1423)
- fix(deps): bump libphonenumber-js from 1.9.13 to 1.9.14 [`#1417`](https://github.com/opengovsg/FormSG/pull/1417)
- refactor: return custom HashingError from utils when bcrypt fails [`#1426`](https://github.com/opengovsg/FormSG/pull/1426)
- feat: rename /admin/form endpoint to /admin/forms, correct dir structure of /api/v3 routes [`#1425`](https://github.com/opengovsg/FormSG/pull/1425)
- build: automate dependency upgrades using mergify [`#1424`](https://github.com/opengovsg/FormSG/pull/1424)
- feat: create new PATCH endpoint for updating form settings [`#1383`](https://github.com/opengovsg/FormSG/pull/1383)
- fix(deps): bump @sentry/integrations from 6.2.2 to 6.2.3 [`#1419`](https://github.com/opengovsg/FormSG/pull/1419)
- fix(deps): bump neverthrow from 4.2.0 to 4.2.1 [`#1416`](https://github.com/opengovsg/FormSG/pull/1416)
- chore(deps-dev): bump jasmine-core from 3.6.0 to 3.7.1 [`#1415`](https://github.com/opengovsg/FormSG/pull/1415)
- chore(deps-dev): bump jasmine from 3.6.4 to 3.7.0 [`#1413`](https://github.com/opengovsg/FormSG/pull/1413)
- fix(deps): bump opossum from 5.1.3 to 6.0.0 [`#1412`](https://github.com/opengovsg/FormSG/pull/1412)
- feat: show error Toastr for intranet users on SPCP forms [`#1397`](https://github.com/opengovsg/FormSG/pull/1397)
- chore(deps-dev): bump ts-jest from 26.5.3 to 26.5.4 [`#1399`](https://github.com/opengovsg/FormSG/pull/1399)
- chore(deps-dev): bump eslint-plugin-jest from 24.3.1 to 24.3.2 [`#1400`](https://github.com/opengovsg/FormSG/pull/1400)
- fix(deps): bump aws-sdk from 2.864.0 to 2.866.0 [`#1404`](https://github.com/opengovsg/FormSG/pull/1404)
- chore(deps): update spcp-auth-client, mockpass [`#1406`](https://github.com/opengovsg/FormSG/pull/1406)
- chore: change verified sms modal copy [`#1403`](https://github.com/opengovsg/FormSG/pull/1403)
- chore(deps-dev): bump @types/jest from 26.0.20 to 26.0.21 [`#1402`](https://github.com/opengovsg/FormSG/pull/1402)
- feat: switch to CorpPass Cloud for test form [`#1392`](https://github.com/opengovsg/FormSG/pull/1392)
- refactor: Add handler for encrypted submissions controller [`#1362`](https://github.com/opengovsg/FormSG/pull/1362)
- ref: convert mail and sms services into neverthrown variants [`#1344`](https://github.com/opengovsg/FormSG/pull/1344)
- refactor: rename type to AnalyticStatsDto [`#1393`](https://github.com/opengovsg/FormSG/pull/1393)
- fix(deps): bump twilio from 3.57.0 to 3.58.0 [`#1394`](https://github.com/opengovsg/FormSG/pull/1394)
- fix(deps): bump convict from 6.0.0 to 6.0.1 [`#1395`](https://github.com/opengovsg/FormSG/pull/1395)
- chore(deps-dev): bump @types/express-serve-static-core [`#1390`](https://github.com/opengovsg/FormSG/pull/1390)
- chore(deps-dev): bump @opengovsg/mockpass from 2.6.6 to 2.6.7 [`#1387`](https://github.com/opengovsg/FormSG/pull/1387)
- chore(deps-dev): bump @typescript-eslint/parser from 4.17.0 to 4.18.0 [`#1386`](https://github.com/opengovsg/FormSG/pull/1386)
- fix(deps): bump aws-sdk from 2.863.0 to 2.864.0 [`#1388`](https://github.com/opengovsg/FormSG/pull/1388)
- chore: merge 5.2.0 into develop [`#1384`](https://github.com/opengovsg/FormSG/pull/1384)
- chore(deps-dev): bump @types/node from 14.14.34 to 14.14.35 [`#1378`](https://github.com/opengovsg/FormSG/pull/1378)
- chore(deps-dev): bump @types/mongodb from 3.6.9 to 3.6.10 [`#1377`](https://github.com/opengovsg/FormSG/pull/1377)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1380`](https://github.com/opengovsg/FormSG/pull/1380)
- fix(deps): bump neverthrow from 4.1.1 to 4.2.0 [`#1379`](https://github.com/opengovsg/FormSG/pull/1379)
- refactor: migrate yesno validator to typescript, with tests [`#1372`](https://github.com/opengovsg/FormSG/pull/1372)
- refactor: convert analytics module to TypeScript/fp-ts, remove statistics animation on landing page [`#1361`](https://github.com/opengovsg/FormSG/pull/1361)
- chore: bump version to v5.3.0 [`36c9bd8`](https://github.com/opengovsg/FormSG/commit/36c9bd8f23cdc7b9c8b961e8300d4b35adae1922)
- fix: add rows attr to email confirmation email body textarea [`941b6bf`](https://github.com/opengovsg/FormSG/commit/941b6bfb1f847fa8a0fb532977acb09aef87bbe2)

#### [v5.2.0](https://github.com/opengovsg/FormSG/compare/v5.1.0...v5.2.0)

> 16 March 2021

- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.2 to 1.4.3 [`#1370`](https://github.com/opengovsg/FormSG/pull/1370)
- chore(deps-dev): bump @types/nodemailer from 6.4.0 to 6.4.1 [`#1373`](https://github.com/opengovsg/FormSG/pull/1373)
- chore(deps-dev): bump mockdate from 3.0.2 to 3.0.3 [`#1374`](https://github.com/opengovsg/FormSG/pull/1374)
- chore(deps-dev): bump eslint from 7.21.0 to 7.22.0 [`#1375`](https://github.com/opengovsg/FormSG/pull/1375)
- feat: use isPossible for phone number validation [`#1317`](https://github.com/opengovsg/FormSG/pull/1317)
- fix(deps): bump convict-format-with-validator from 6.0.0 to 6.0.1 [`#1369`](https://github.com/opengovsg/FormSG/pull/1369)
- chore(deps-dev): bump @types/convict from 6.0.0 to 6.0.1 [`#1371`](https://github.com/opengovsg/FormSG/pull/1371)
- chore(deps-dev): bump eslint-plugin-jest from 24.2.1 to 24.3.1 [`#1368`](https://github.com/opengovsg/FormSG/pull/1368)
- fix(deps): bump aws-sdk from 2.861.0 to 2.863.0 [`#1367`](https://github.com/opengovsg/FormSG/pull/1367)
- chore(deps-dev): bump ngrok from 3.4.0 to 3.4.1 [`#1363`](https://github.com/opengovsg/FormSG/pull/1363)
- fix(deps): bump connect-mongo from 4.3.1 to 4.4.0 [`#1357`](https://github.com/opengovsg/FormSG/pull/1357)
- fix(deps): bump @sentry/browser from 6.2.1 to 6.2.2 [`#1358`](https://github.com/opengovsg/FormSG/pull/1358)
- chore(deps-dev): bump @types/node from 14.14.33 to 14.14.34 [`#1364`](https://github.com/opengovsg/FormSG/pull/1364)
- test: jest tests for mobile number validation, including signature validation [`#1349`](https://github.com/opengovsg/FormSG/pull/1349)
- chore(deps-dev): bump @opengovsg/mockpass from 2.6.5 to 2.6.6 [`#1359`](https://github.com/opengovsg/FormSG/pull/1359)
- fix(deps): bump @sentry/integrations from 6.2.1 to 6.2.2 [`#1360`](https://github.com/opengovsg/FormSG/pull/1360)
- chore(deps-dev): bump @babel/core from 7.13.8 to 7.13.10 [`#1354`](https://github.com/opengovsg/FormSG/pull/1354)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.4.0 to 1.4.2 [`#1353`](https://github.com/opengovsg/FormSG/pull/1353)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#1331`](https://github.com/opengovsg/FormSG/pull/1331)
- fix(deps): bump libphonenumber-js from 1.9.12 to 1.9.13 [`#1352`](https://github.com/opengovsg/FormSG/pull/1352)
- chore(deps-dev): bump eslint-plugin-jest from 24.1.9 to 24.2.1 [`#1351`](https://github.com/opengovsg/FormSG/pull/1351)
- fix(deps): bump connect-mongo from 4.2.2 to 4.3.1 [`#1346`](https://github.com/opengovsg/FormSG/pull/1346)
- fix(deps): bump aws-sdk from 2.859.0 to 2.861.0 [`#1347`](https://github.com/opengovsg/FormSG/pull/1347)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1336`](https://github.com/opengovsg/FormSG/pull/1336)
- chore(deps-dev): bump @babel/preset-env from 7.13.9 to 7.13.10 [`#1333`](https://github.com/opengovsg/FormSG/pull/1333)
- build: remove unused await-to-js [`#1345`](https://github.com/opengovsg/FormSG/pull/1345)
- feat: remove status key in ApplicationError class [`#1338`](https://github.com/opengovsg/FormSG/pull/1338)
- build: merge release 5.1.0 into develop [`#1341`](https://github.com/opengovsg/FormSG/pull/1341)
- chore: bump version to 5.2.0 [`0eca821`](https://github.com/opengovsg/FormSG/commit/0eca8214f75345c76915ee8c14f342316dd1f190)

### [v5.1.0](https://github.com/opengovsg/FormSG/compare/v4.59.1...v5.1.0)

> 10 March 2021

- chore(deps-dev): bump @types/node from 14.14.32 to 14.14.33 [`#1326`](https://github.com/opengovsg/FormSG/pull/1326)
- fix(deps): bump @babel/runtime from 7.13.9 to 7.13.10 [`#1327`](https://github.com/opengovsg/FormSG/pull/1327)
- chore(deps-dev): bump @typescript-eslint/parser from 4.16.1 to 4.17.0 [`#1328`](https://github.com/opengovsg/FormSG/pull/1328)
- feat(frontend): write FieldVerificationService in TypeScript [`#1259`](https://github.com/opengovsg/FormSG/pull/1259)
- fix(deps): bump aws-sdk from 2.858.0 to 2.859.0 [`#1329`](https://github.com/opengovsg/FormSG/pull/1329)
- refactor: stop replacing spaces in SAML artifact [`#1325`](https://github.com/opengovsg/FormSG/pull/1325)
- feat: remove MyInfo error_description support [`#1323`](https://github.com/opengovsg/FormSG/pull/1323)
- refactor/logic: Validate webpack upgrades are ready for React migration [`#1201`](https://github.com/opengovsg/FormSG/pull/1201)
- fix: put back link for email reliability [`#1324`](https://github.com/opengovsg/FormSG/pull/1324)
- chore(deps-dev): bump stylelint-config-standard from 20.0.0 to 21.0.0 [`#1321`](https://github.com/opengovsg/FormSG/pull/1321)
- chore(deps-dev): bump eslint-plugin-jest from 24.1.8 to 24.1.9 [`#1319`](https://github.com/opengovsg/FormSG/pull/1319)
- chore(deps-dev): bump mongodb-memory-server-core from 6.9.3 to 6.9.6 [`#1318`](https://github.com/opengovsg/FormSG/pull/1318)
- test: add tests for new MyInfo functionality [`#1313`](https://github.com/opengovsg/FormSG/pull/1313)
- refactor: remove try-catch from submissions pipeline [`#1315`](https://github.com/opengovsg/FormSG/pull/1315)
- feat: remove MyInfo support from SPCP endpoints [`#1314`](https://github.com/opengovsg/FormSG/pull/1314)
- feat: upgrade to beta version of myinfo-gov-client [`#1311`](https://github.com/opengovsg/FormSG/pull/1311)
- refactor: encapsulate parsed responses (part 1) [`#1140`](https://github.com/opengovsg/FormSG/pull/1140)
- refactor: migrate checkbox validator to typescript [`#1225`](https://github.com/opengovsg/FormSG/pull/1225)
- chore(deps-dev): bump eslint-plugin-jest from 24.1.5 to 24.1.8 [`#1308`](https://github.com/opengovsg/FormSG/pull/1308)
- chore(deps-dev): bump @types/convict from 5.2.2 to 6.0.0 [`#1309`](https://github.com/opengovsg/FormSG/pull/1309)
- chore(deps-dev): bump stylelint from 13.11.0 to 13.12.0 [`#1307`](https://github.com/opengovsg/FormSG/pull/1307)
- chore(deps-dev): bump @types/mongodb from 3.6.8 to 3.6.9 [`#1303`](https://github.com/opengovsg/FormSG/pull/1303)
- chore(deps-dev): bump eslint-plugin-jest from 24.1.5 to 24.1.7 [`#1304`](https://github.com/opengovsg/FormSG/pull/1304)
- fix(deps): bump aws-sdk from 2.856.0 to 2.858.0 [`#1302`](https://github.com/opengovsg/FormSG/pull/1302)
- fix(deps): bump libphonenumber-js from 1.9.11 to 1.9.12 [`#1301`](https://github.com/opengovsg/FormSG/pull/1301)
- chore(deps-dev): bump @types/node from 14.14.31 to 14.14.32 [`#1300`](https://github.com/opengovsg/FormSG/pull/1300)
- feat: Add submission limits for storage mode form submissions [`#1268`](https://github.com/opengovsg/FormSG/pull/1268)
- chore(deps-dev): bump ts-jest from 26.5.2 to 26.5.3 [`#1295`](https://github.com/opengovsg/FormSG/pull/1295)
- chore: change copy & insert secretkeyloss golink  [`#1293`](https://github.com/opengovsg/FormSG/pull/1293)
- chore(deps-dev): bump testcafe from 1.11.0 to 1.12.0 [`#1294`](https://github.com/opengovsg/FormSG/pull/1294)
- fix(deps): bump aws-info from 1.1.0 to 1.2.0 [`#1290`](https://github.com/opengovsg/FormSG/pull/1290)
- chore(deps-dev): bump eslint from 7.20.0 to 7.21.0 [`#1289`](https://github.com/opengovsg/FormSG/pull/1289)
- fix(deps): bump @sentry/integrations from 6.2.0 to 6.2.1 [`#1288`](https://github.com/opengovsg/FormSG/pull/1288)
- chore(deps-dev): bump eslint-config-prettier from 8.0.0 to 8.1.0 [`#1287`](https://github.com/opengovsg/FormSG/pull/1287)
- fix(deps): bump connect-mongo from 4.2.0 to 4.2.2 [`#1286`](https://github.com/opengovsg/FormSG/pull/1286)
- chore(deps-dev): bump @babel/core from 7.12.17 to 7.13.8 [`#1285`](https://github.com/opengovsg/FormSG/pull/1285)
- refactor: migrate attachment validator to ts [`#1181`](https://github.com/opengovsg/FormSG/pull/1181)
- fix(deps): bump has-ansi from 4.0.0 to 4.0.1 [`#1284`](https://github.com/opengovsg/FormSG/pull/1284)
- fix(deps): bump nodemailer from 6.4.18 to 6.5.0 [`#1282`](https://github.com/opengovsg/FormSG/pull/1282)
- chore(deps-dev): bump ts-node-dev from 1.1.1 to 1.1.6 [`#1281`](https://github.com/opengovsg/FormSG/pull/1281)
- fix(deps): bump aws-sdk from 2.848.0 to 2.856.0 [`#1280`](https://github.com/opengovsg/FormSG/pull/1280)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1278`](https://github.com/opengovsg/FormSG/pull/1278)
- fix(deps): bump @babel/runtime from 7.12.18 to 7.13.9 [`#1276`](https://github.com/opengovsg/FormSG/pull/1276)
- fix(deps): bump twilio from 3.56.0 to 3.57.0 [`#1275`](https://github.com/opengovsg/FormSG/pull/1275)
- fix(deps): bump bcrypt from 5.0.0 to 5.0.1 [`#1274`](https://github.com/opengovsg/FormSG/pull/1274)
- refactor: convert frontend MyInfo services to TypeScript [`#1233`](https://github.com/opengovsg/FormSG/pull/1233)
- chore(deps-dev): bump core-js from 3.9.0 to 3.9.1 [`#1269`](https://github.com/opengovsg/FormSG/pull/1269)
- chore: add newline in husky .gitignore [`#1272`](https://github.com/opengovsg/FormSG/pull/1272)
- fix(deps): bump whatwg-fetch from 3.6.1 to 3.6.2 [`#1271`](https://github.com/opengovsg/FormSG/pull/1271)
- fix(deps): bump connect-mongo from 3.2.0 to 4.2.0 [`#1240`](https://github.com/opengovsg/FormSG/pull/1240)
- chore(deps-dev): bump @opengovsg/mockpass from 2.6.3 to 2.6.4 [`#1267`](https://github.com/opengovsg/FormSG/pull/1267)
- chore(deps-dev): bump husky from 4.3.8 to 5.1.3 [`#1105`](https://github.com/opengovsg/FormSG/pull/1105)
- chore(deps-dev): bump @typescript-eslint/parser from 4.15.2 to 4.16.1 [`#1266`](https://github.com/opengovsg/FormSG/pull/1266)
- chore(deps-dev): bump @babel/preset-env from 7.12.17 to 7.13.9 [`#1264`](https://github.com/opengovsg/FormSG/pull/1264)
- chore: Revert "feat: Add submission limits for storage mode form submissions (#1097)" [`#1265`](https://github.com/opengovsg/FormSG/pull/1265)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#1263`](https://github.com/opengovsg/FormSG/pull/1263)
- fix(deps): bump @sentry/browser from 6.2.0 to 6.2.1 [`#1262`](https://github.com/opengovsg/FormSG/pull/1262)
- chore(deps-dev): bump ts-jest from 26.5.1 to 26.5.2 [`#1261`](https://github.com/opengovsg/FormSG/pull/1261)
- feat: change logging of incorrect captcha response from error to warn [`#1258`](https://github.com/opengovsg/FormSG/pull/1258)
- feat(frontend): migrate file handler service to Typescript, update frontend test framework and lint [`#1243`](https://github.com/opengovsg/FormSG/pull/1243)
- chore(deps-dev): bump stylelint-prettier from 1.1.2 to 1.2.0 [`#1256`](https://github.com/opengovsg/FormSG/pull/1256)
- fix: remove form.msgSrvcName validation and add human error recovery message [`#1235`](https://github.com/opengovsg/FormSG/pull/1235)
- fix(deps): bump neverthrow from 4.1.0 to 4.1.1 [`#1255`](https://github.com/opengovsg/FormSG/pull/1255)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1253`](https://github.com/opengovsg/FormSG/pull/1253)
- feat: add timestamp to form submission end page [`#1110`](https://github.com/opengovsg/FormSG/pull/1110)
- chore(deps-dev): bump @typescript-eslint/parser from 4.15.1 to 4.15.2 [`#1217`](https://github.com/opengovsg/FormSG/pull/1217)
- feat: Add submission limits for storage mode form submissions [`#1097`](https://github.com/opengovsg/FormSG/pull/1097)
- chore: merge v5.0.4 into develop [`#1250`](https://github.com/opengovsg/FormSG/pull/1250)
- chore: merge Release v5.0.3 back to develop branch [`#1248`](https://github.com/opengovsg/FormSG/pull/1248)
- fix: format workpass status correctly, preview submissions, copy changes [`#1237`](https://github.com/opengovsg/FormSG/pull/1237)
- feat: update editable fields and clear cookie upon submission [`#1232`](https://github.com/opengovsg/FormSG/pull/1232)
- style: update end page styling [`#1231`](https://github.com/opengovsg/FormSG/pull/1231)
- feat: migrate to MyInfo V3 [`#1175`](https://github.com/opengovsg/FormSG/pull/1175)
- chore: merge v5.0.1 into develop [`#1241`](https://github.com/opengovsg/FormSG/pull/1241)
- fix: format workpass status correctly, preview submissions, copy changes [`#1237`](https://github.com/opengovsg/FormSG/pull/1237)
- feat: update editable fields and clear cookie upon submission [`#1232`](https://github.com/opengovsg/FormSG/pull/1232)
- style: update end page styling [`#1231`](https://github.com/opengovsg/FormSG/pull/1231)
- feat: migrate to MyInfo V3 [`#1175`](https://github.com/opengovsg/FormSG/pull/1175)
- chore: merge v4.59.1 into develop [`#1227`](https://github.com/opengovsg/FormSG/pull/1227)
- build: release v4.59.1 hotfix [`#1226`](https://github.com/opengovsg/FormSG/pull/1226)
- build: release v4.59.0 [`#1220`](https://github.com/opengovsg/FormSG/pull/1220)
- build: Release 4.58.2 - hotfix msgSrvcName validation [`#1199`](https://github.com/opengovsg/FormSG/pull/1199)
- build: release 4.58.1 - hotfix decimal fields [`#1177`](https://github.com/opengovsg/FormSG/pull/1177)
- build: release 4.58.0 [`#1146`](https://github.com/opengovsg/FormSG/pull/1146)
- build: release 4.57.0 [`#1113`](https://github.com/opengovsg/FormSG/pull/1113)
- build: release 4.56.0 - table dropdown fix, deprecate MyInfo fields [`#1079`](https://github.com/opengovsg/FormSG/pull/1079)
- build: release 4.55.0 [`#1048`](https://github.com/opengovsg/FormSG/pull/1048)
- build: release 4.54.0 [`#1030`](https://github.com/opengovsg/FormSG/pull/1030)
- build: release 4.53.0 [`#1004`](https://github.com/opengovsg/FormSG/pull/1004)
- build: release 4.52.1 - revert boxicons upgrade [`#985`](https://github.com/opengovsg/FormSG/pull/985)
- build: Release 4.52.0 [`#975`](https://github.com/opengovsg/FormSG/pull/975)
- build: Release 4.51.0 [`#920`](https://github.com/opengovsg/FormSG/pull/920)
- build: release 4.50.3 - hotfix for undefined SPCP info [`#918`](https://github.com/opengovsg/FormSG/pull/918)
- build: release v4.50.2 hotfix [`#894`](https://github.com/opengovsg/FormSG/pull/894)
- build: release v4.50.1 - hotfix for email format validation [`#880`](https://github.com/opengovsg/FormSG/pull/880)
- build: release v4.50.0 [`#862`](https://github.com/opengovsg/FormSG/pull/862)
- build: release 4.49.1 [`#848`](https://github.com/opengovsg/FormSG/pull/848)
- build: release 4.49.0 [`#842`](https://github.com/opengovsg/FormSG/pull/842)
- build: release 4.48.2 - log errors in concatResponse [`#835`](https://github.com/opengovsg/FormSG/pull/835)
- build: Release v4.48.1 hotfix [`#766`](https://github.com/opengovsg/FormSG/pull/766)
- build: release v4.48.0 [`#760`](https://github.com/opengovsg/FormSG/pull/760)
- build: release 4.47.0 [`#715`](https://github.com/opengovsg/FormSG/pull/715)
- build: Release v4.46.1 hotfix [`#681`](https://github.com/opengovsg/FormSG/pull/681)
- build: Release v4.46.0 [`#653`](https://github.com/opengovsg/FormSG/pull/653)
- build: Release 4.45.1: hotfix recipient email input [`#647`](https://github.com/opengovsg/FormSG/pull/647)
- build: Release 4.45.0 [`#606`](https://github.com/opengovsg/FormSG/pull/606)
- build: release 4.44.0 [`#576`](https://github.com/opengovsg/FormSG/pull/576)
- build: release 4.43.2 [`#551`](https://github.com/opengovsg/FormSG/pull/551)
- build: Release 4.43.0 [`#529`](https://github.com/opengovsg/FormSG/pull/529)
- build: Release 4.42.0 [`#518`](https://github.com/opengovsg/FormSG/pull/518)
- build: Release 4.41.0 [`#493`](https://github.com/opengovsg/FormSG/pull/493)
- build: release v4.40.0 [`#460`](https://github.com/opengovsg/FormSG/pull/460)
- build: release v4.39.0 [`#434`](https://github.com/opengovsg/FormSG/pull/434)
- build: release v4.38.1 [`#423`](https://github.com/opengovsg/FormSG/pull/423)
- build: release v4.38.0 [`#414`](https://github.com/opengovsg/FormSG/pull/414)
- build: Release v4.37.1 [`#388`](https://github.com/opengovsg/FormSG/pull/388)
- build: Release v4.37.0 [`#381`](https://github.com/opengovsg/FormSG/pull/381)
- fix: release 4.35.1 hotfix - Return generic error instead of Joi error [`#333`](https://github.com/opengovsg/FormSG/pull/333)
- build: release 4.35.0 [`#320`](https://github.com/opengovsg/FormSG/pull/320)
- build: Release 4.34.1 - log all critical bounces [`#310`](https://github.com/opengovsg/FormSG/pull/310)
- feature: release 4.34.0 [`#297`](https://github.com/opengovsg/FormSG/pull/297)
- feat: Release 4.33.0 [`#239`](https://github.com/opengovsg/FormSG/pull/239)
- fix: Hotfix v4.32.1 -- split mail by semicolon in addition to comma when validating [`#222`](https://github.com/opengovsg/FormSG/pull/222)
- feat: Release v4.32.0 [`#201`](https://github.com/opengovsg/FormSG/pull/201)
- Release v4.31.0 - improve docs, log IP, fix tests [`#152`](https://github.com/opengovsg/FormSG/pull/152)
- Release 4.30.4  - revert filtering by submission ID [`#137`](https://github.com/opengovsg/FormSG/pull/137)
- build: Release 4.30.3 - Typescript migrations, filter storage mode responses by submission id [`#123`](https://github.com/opengovsg/FormSG/pull/123)
- Release 4.30.2 - fix AWS endpoint and /emailnotifications log group [`#78`](https://github.com/opengovsg/FormSG/pull/78)
- build: Release 4.30.1 - Fix field creation on old clients [`#74`](https://github.com/opengovsg/FormSG/pull/74)
- Release 4.30.0 - acknowledgement for secret key backup, TypeScript migrations [`#67`](https://github.com/opengovsg/FormSG/pull/67)
- chore: bump version to 5.1.0 [`8bb5ad1`](https://github.com/opengovsg/FormSG/commit/8bb5ad107e224d6957d873b34e8646c1d3f7f477)
- chore: bump version to v5.0.2 [`256d772`](https://github.com/opengovsg/FormSG/commit/256d772f35d69a535a8062e36a6b2c1e5609784e)
- chore: bump version to 5.0.4 [`9a422f8`](https://github.com/opengovsg/FormSG/commit/9a422f8fceb2a608f4983306376b54bd79cb8f77)

#### [v4.59.1](https://github.com/opengovsg/FormSG/compare/v4.59.0...v4.59.1)

> 23 February 2021

- feat: remove updateFormValidator [`92f3f75`](https://github.com/opengovsg/FormSG/commit/92f3f75bc760f32bdb495e27eb880d53f1562093)
- chore: bump version to v4.59.1 [`a712594`](https://github.com/opengovsg/FormSG/commit/a712594146e294a01cea13e429e4ed03109a1f70)

#### [v4.59.0](https://github.com/opengovsg/FormSG/compare/v4.58.2...v4.59.0)

> 23 February 2021

- fix: add _id key in permissionList object for updateForm validator [`#1224`](https://github.com/opengovsg/FormSG/pull/1224)
- chore: use formsg-sdk beta release [`#1219`](https://github.com/opengovsg/FormSG/pull/1219)
- chore(deps-dev): bump csv-parse from 4.15.1 to 4.15.3 [`#1213`](https://github.com/opengovsg/FormSG/pull/1213)
- refactor: move addLogin method to Billing module [`#1195`](https://github.com/opengovsg/FormSG/pull/1195)
- chore(deps-dev): bump concurrently from 5.3.0 to 6.0.0 [`#1202`](https://github.com/opengovsg/FormSG/pull/1202)
- chore(deps-dev): bump stylelint from 13.10.0 to 13.11.0 [`#1206`](https://github.com/opengovsg/FormSG/pull/1206)
- chore(deps-dev): bump @types/node from 14.14.30 to 14.14.31 [`#1207`](https://github.com/opengovsg/FormSG/pull/1207)
- fix(deps): bump aws-sdk from 2.847.0 to 2.848.0 [`#1203`](https://github.com/opengovsg/FormSG/pull/1203)
- chore(deps-dev): bump eslint-config-prettier from 7.2.0 to 8.0.0 [`#1204`](https://github.com/opengovsg/FormSG/pull/1204)
- fix(deps): bump lodash from 4.17.20 to 4.17.21 [`#1205`](https://github.com/opengovsg/FormSG/pull/1205)
- refactor: migrate number validator to typescript [`#1145`](https://github.com/opengovsg/FormSG/pull/1145)
- refactor: migrate email validator to ts [`#1126`](https://github.com/opengovsg/FormSG/pull/1126)
- chore: merge 4.58.2 into develop [`#1200`](https://github.com/opengovsg/FormSG/pull/1200)
- fix(deps): bump @sentry/integrations from 6.1.0 to 6.2.0 [`#1198`](https://github.com/opengovsg/FormSG/pull/1198)
- fix(deps): bump express-winston from 4.0.5 to 4.1.0 [`#1197`](https://github.com/opengovsg/FormSG/pull/1197)
- chore(deps-dev): bump @babel/preset-env from 7.12.16 to 7.12.17 [`#1196`](https://github.com/opengovsg/FormSG/pull/1196)
- fix(deps): bump @babel/runtime from 7.12.13 to 7.12.18 [`#1194`](https://github.com/opengovsg/FormSG/pull/1194)
- chore(deps-dev): bump core-js from 3.8.3 to 3.9.0 [`#1193`](https://github.com/opengovsg/FormSG/pull/1193)
- fix(deps): bump aws-sdk from 2.846.0 to 2.847.0 [`#1192`](https://github.com/opengovsg/FormSG/pull/1192)
- chore(deps-dev): bump @types/node from 14.14.28 to 14.14.30 [`#1191`](https://github.com/opengovsg/FormSG/pull/1191)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#1190`](https://github.com/opengovsg/FormSG/pull/1190)
- chore(deps-dev): bump @types/mongodb from 3.6.7 to 3.6.8 [`#1189`](https://github.com/opengovsg/FormSG/pull/1189)
- fix(deps): bump @sentry/browser from 6.1.0 to 6.2.0 [`#1188`](https://github.com/opengovsg/FormSG/pull/1188)
- fix(deps): bump whatwg-fetch from 3.5.0 to 3.6.1 [`#1187`](https://github.com/opengovsg/FormSG/pull/1187)
- chore(deps-dev): bump @babel/core from 7.12.16 to 7.12.17 [`#1185`](https://github.com/opengovsg/FormSG/pull/1185)
- chore(deps-dev): bump @opengovsg/mockpass from 2.6.2 to 2.6.3 [`#1184`](https://github.com/opengovsg/FormSG/pull/1184)
- fix(deps): bump neverthrow from 4.0.1 to 4.1.0 [`#1170`](https://github.com/opengovsg/FormSG/pull/1170)
- fix: agency logo on development environment [`#1182`](https://github.com/opengovsg/FormSG/pull/1182)
- chore(deps-dev): bump eslint-plugin-jest from 24.1.3 to 24.1.5 [`#1180`](https://github.com/opengovsg/FormSG/pull/1180)
- fix(deps): bump aws-sdk from 2.844.0 to 2.846.0 [`#1179`](https://github.com/opengovsg/FormSG/pull/1179)
- fix(deps): bump express-rate-limit from 5.2.5 to 5.2.6 [`#1178`](https://github.com/opengovsg/FormSG/pull/1178)
- build(mongodb): tests should run on mongo v4.0.22 [`#1173`](https://github.com/opengovsg/FormSG/pull/1173)
- test: add missing modules/verified-content tests [`#1172`](https://github.com/opengovsg/FormSG/pull/1172)
- feat: use textarea for providing checkbox options [`#962`](https://github.com/opengovsg/FormSG/pull/962)
- chore(deps-dev): bump eslint from 7.19.0 to 7.20.0 [`#1168`](https://github.com/opengovsg/FormSG/pull/1168)
- chore(deps-dev): bump testcafe from 1.10.1 to 1.11.0 [`#1165`](https://github.com/opengovsg/FormSG/pull/1165)
- chore(deps-dev): bump form-data from 3.0.0 to 4.0.0 [`#1167`](https://github.com/opengovsg/FormSG/pull/1167)
- fix(deps): bump express-rate-limit from 5.2.3 to 5.2.5 [`#1166`](https://github.com/opengovsg/FormSG/pull/1166)
- fix(deps): bump twilio from 3.55.0 to 3.56.0 [`#1164`](https://github.com/opengovsg/FormSG/pull/1164)
- chore(deps-dev): bump ts-jest from 26.5.0 to 26.5.1 [`#1161`](https://github.com/opengovsg/FormSG/pull/1161)
- chore(deps-dev): bump @types/mongodb from 3.6.5 to 3.6.7 [`#1162`](https://github.com/opengovsg/FormSG/pull/1162)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1163`](https://github.com/opengovsg/FormSG/pull/1163)
- chore: merge 4.58.0 into develop [`#1160`](https://github.com/opengovsg/FormSG/pull/1160)
- chore: set dependabot to run at 1am singapore time [`#1158`](https://github.com/opengovsg/FormSG/pull/1158)
- fix(deps): bump aws-sdk from 2.838.0 to 2.844.0 [`#1153`](https://github.com/opengovsg/FormSG/pull/1153)
- chore(deps-dev): bump @babel/preset-env from 7.12.13 to 7.12.16 [`#1155`](https://github.com/opengovsg/FormSG/pull/1155)
- chore(deps-dev): bump @types/node from 14.14.22 to 14.14.28 [`#1154`](https://github.com/opengovsg/FormSG/pull/1154)
- fix: Revert "chore: update package and typings for express session (#1141)" [`#1156`](https://github.com/opengovsg/FormSG/pull/1156)
- chore(deps-dev): bump @types/ejs from 3.0.5 to 3.0.6 [`#1150`](https://github.com/opengovsg/FormSG/pull/1150)
- build: Revert "fix/travis: wean off Travis workspaces (#1067)" [`#1147`](https://github.com/opengovsg/FormSG/pull/1147)
- chore: update package and typings for express session [`#1141`](https://github.com/opengovsg/FormSG/pull/1141)
- chore(deps-dev): bump @typescript-eslint/parser from 4.15.0 to 4.15.1 [`#1148`](https://github.com/opengovsg/FormSG/pull/1148)
- refactor: migrate preview admin form endpoint to Typescript [`#864`](https://github.com/opengovsg/FormSG/pull/864)
- ref: migrate update form flow to TypeScript [`#883`](https://github.com/opengovsg/FormSG/pull/883)
- fix(deps): bump nodemailer from 6.4.17 to 6.4.18 [`#1143`](https://github.com/opengovsg/FormSG/pull/1143)
- fix(deps): bump @sentry/integrations from 5.30.0 to 6.1.0 [`#1142`](https://github.com/opengovsg/FormSG/pull/1142)
- fix(deps): bump libphonenumber-js from 1.9.8 to 1.9.11 [`#1138`](https://github.com/opengovsg/FormSG/pull/1138)
- chore: bump version to v4.59.0 [`21bee76`](https://github.com/opengovsg/FormSG/commit/21bee768bb40e9eae57fe25b8a3c7b2ea3ccc130)

#### [v4.58.2](https://github.com/opengovsg/FormSG/compare/v4.58.1...v4.58.2)

> 19 February 2021

- chore: bump version to 4.58.2 [`8fec3d4`](https://github.com/opengovsg/FormSG/commit/8fec3d461ca707296bed4c9d90dd12f374a5e2f1)
- fix: allow slash in msgSrvcName [`31fc57c`](https://github.com/opengovsg/FormSG/commit/31fc57c815fa903e822e4cce0384d96d8ca3329b)

#### [v4.58.1](https://github.com/opengovsg/FormSG/compare/v4.58.0...v4.58.1)

> 17 February 2021

- fix: Release 4.58.1 hotfix - mobile signature validation [`#1151`](https://github.com/opengovsg/FormSG/pull/1151)
- fix: add back homeno icon [`#1152`](https://github.com/opengovsg/FormSG/pull/1152)
- chore: bump version to 4.58.1 [`d4a29df`](https://github.com/opengovsg/FormSG/commit/d4a29dffe6af49c98c42f6675531731c228333e6)
- fix: allow 0 as fieldValue [`a81fda2`](https://github.com/opengovsg/FormSG/commit/a81fda281338e22a4c3af859e84cd5f1d6c66af6)

#### [v4.58.0](https://github.com/opengovsg/FormSG/compare/v4.57.0...v4.58.0)

> 16 February 2021

- chore(deps-dev): bump typescript from 4.1.4 to 4.1.5 [`#1137`](https://github.com/opengovsg/FormSG/pull/1137)
- chore(deps-dev): bump @babel/core from 7.12.13 to 7.12.16 [`#1136`](https://github.com/opengovsg/FormSG/pull/1136)
- fix(deps): bump moment-timezone from 0.5.32 to 0.5.33 [`#1130`](https://github.com/opengovsg/FormSG/pull/1130)
- fix(deps): bump jszip from 3.5.0 to 3.6.0 [`#1131`](https://github.com/opengovsg/FormSG/pull/1131)
- chore(deps-dev): bump lint-staged from 10.5.3 to 10.5.4 [`#1132`](https://github.com/opengovsg/FormSG/pull/1132)
- chore(deps-dev): bump stylelint from 13.8.0 to 13.10.0 [`#1135`](https://github.com/opengovsg/FormSG/pull/1135)
- refactor: remove SPCP_COOKIE_MAX_AGE [`#1134`](https://github.com/opengovsg/FormSG/pull/1134)
- feat: deprecate MyInfo fields for V3 (step 3 - drop support) [`#1073`](https://github.com/opengovsg/FormSG/pull/1073)
- build: docker-compose to use mongo:4.0 image [`#1114`](https://github.com/opengovsg/FormSG/pull/1114)
- feat: update SMS OTP message [`#1085`](https://github.com/opengovsg/FormSG/pull/1085)
- chore(deps-dev): bump @typescript-eslint/parser from 4.12.0 to 4.15.0 [`#1106`](https://github.com/opengovsg/FormSG/pull/1106)
- chore(deps-dev): bump ts-mock-imports from 1.3.1 to 1.3.3 [`#1122`](https://github.com/opengovsg/FormSG/pull/1122)
- fix(deps): bump fp-ts from 2.9.4 to 2.9.5 [`#1124`](https://github.com/opengovsg/FormSG/pull/1124)
- chore(deps-dev): bump @types/express-rate-limit from 5.1.0 to 5.1.1 [`#1123`](https://github.com/opengovsg/FormSG/pull/1123)
- fix(deps): bump web-streams-polyfill from 3.0.1 to 3.0.2 [`#1121`](https://github.com/opengovsg/FormSG/pull/1121)
- chore(deps-dev): bump typescript from 4.1.3 to 4.1.4 [`#1120`](https://github.com/opengovsg/FormSG/pull/1120)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1107`](https://github.com/opengovsg/FormSG/pull/1107)
- chore(deps-dev): bump eslint from 7.17.0 to 7.19.0 [`#1108`](https://github.com/opengovsg/FormSG/pull/1108)
- build: merge Release 4.57.0 into develop [`#1117`](https://github.com/opengovsg/FormSG/pull/1117)
- fix: revert merge to extend [`#1115`](https://github.com/opengovsg/FormSG/pull/1115)
- ref: migrate encrypt SP/CP verified content flow into separate module [`#934`](https://github.com/opengovsg/FormSG/pull/934)
- chore: bump version to 4.58.0 [`ad2a796`](https://github.com/opengovsg/FormSG/commit/ad2a7969cc85c94c42a2b105baa9077eb9585917)

#### [v4.57.0](https://github.com/opengovsg/FormSG/compare/v4.56.0...v4.57.0)

> 10 February 2021

- feat: mask cp uid in autoreply to respondent [`#1109`](https://github.com/opengovsg/FormSG/pull/1109)
- fix: interrupt submission if field is blank [`#1096`](https://github.com/opengovsg/FormSG/pull/1096)
- fix(deps): bump @babel/runtime from 7.12.5 to 7.12.13 [`#1098`](https://github.com/opengovsg/FormSG/pull/1098)
- chore(deps-dev): bump ts-jest from 26.4.4 to 26.5.0 [`#1099`](https://github.com/opengovsg/FormSG/pull/1099)
- fix(deps): bump ejs from 3.1.5 to 3.1.6 [`#1100`](https://github.com/opengovsg/FormSG/pull/1100)
- chore(deps-dev): bump @opengovsg/mockpass from 2.6.1 to 2.6.2 [`#1101`](https://github.com/opengovsg/FormSG/pull/1101)
- fix(deps): bump @opengovsg/formsg-sdk from 0.8.2 to 0.8.3 [`#1095`](https://github.com/opengovsg/FormSG/pull/1095)
- fix(deps): bump @sentry/browser from 5.30.0 to 6.1.0 [`#1094`](https://github.com/opengovsg/FormSG/pull/1094)
- chore(deps-dev): bump @types/mongodb from 3.6.3 to 3.6.5 [`#1093`](https://github.com/opengovsg/FormSG/pull/1093)
- fix(deps): bump aws-sdk from 2.834.0 to 2.838.0 [`#1092`](https://github.com/opengovsg/FormSG/pull/1092)
- chore(deps-dev): bump @babel/preset-env from 7.12.11 to 7.12.13 [`#1091`](https://github.com/opengovsg/FormSG/pull/1091)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#1090`](https://github.com/opengovsg/FormSG/pull/1090)
- fix(deps): bump opossum from 5.1.2 to 5.1.3 [`#1069`](https://github.com/opengovsg/FormSG/pull/1069)
- chore: merge 4.56.0 into develop [`#1088`](https://github.com/opengovsg/FormSG/pull/1088)
- fix: upgrade angular-translate from 2.18.3 to 2.18.4 [`#1086`](https://github.com/opengovsg/FormSG/pull/1086)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#1089`](https://github.com/opengovsg/FormSG/pull/1089)
- fix: upgrade sortablejs from 1.12.0 to 1.13.0 [`#1054`](https://github.com/opengovsg/FormSG/pull/1054)
- chore(deps-dev): bump eslint-config-prettier from 7.1.0 to 7.2.0 [`#1081`](https://github.com/opengovsg/FormSG/pull/1081)
- chore(deps-dev): bump @babel/core from 7.12.10 to 7.12.13 [`#1080`](https://github.com/opengovsg/FormSG/pull/1080)
- feat: allow .oa attachments [`#1084`](https://github.com/opengovsg/FormSG/pull/1084)
- test: mock DNS in webhooks tests [`#1056`](https://github.com/opengovsg/FormSG/pull/1056)
- fix: apply dropdown padding on whole table [`#1078`](https://github.com/opengovsg/FormSG/pull/1078)
- feat: add db migration scripts [`#1072`](https://github.com/opengovsg/FormSG/pull/1072)
- feat: filter deprecated fields from admin panel [`#1071`](https://github.com/opengovsg/FormSG/pull/1071)
- refactor: migrate dropdown validator to ts [`#861`](https://github.com/opengovsg/FormSG/pull/861)
- fix(deps): bump fp-ts from 2.9.3 to 2.9.4 [`#1075`](https://github.com/opengovsg/FormSG/pull/1075)
- chore(deps-dev): bump core-js from 3.8.2 to 3.8.3 [`#1076`](https://github.com/opengovsg/FormSG/pull/1076)
- chore(deps-dev): bump supertest from 6.0.1 to 6.1.3 [`#1062`](https://github.com/opengovsg/FormSG/pull/1062)
- chore(deps-dev): bump mongodb-memory-server-core from 6.9.2 to 6.9.3 [`#1063`](https://github.com/opengovsg/FormSG/pull/1063)
- chore(deps-dev): bump csv-parse from 4.15.0 to 4.15.1 [`#1064`](https://github.com/opengovsg/FormSG/pull/1064)
- chore(deps-dev): bump jasmine from 3.6.3 to 3.6.4 [`#1065`](https://github.com/opengovsg/FormSG/pull/1065)
- refactor: combine email submission middleware into controller [`#935`](https://github.com/opengovsg/FormSG/pull/935)
- fix/travis: wean off Travis workspaces [`#1067`](https://github.com/opengovsg/FormSG/pull/1067)
- fix/updates: bugs and refactors after building payments demo [`#1061`](https://github.com/opengovsg/FormSG/pull/1061)
- chore(deps-dev): bump sinon from 9.2.3 to 9.2.4 [`#1057`](https://github.com/opengovsg/FormSG/pull/1057)
- chore(deps-dev): bump @types/express from 4.17.9 to 4.17.11 [`#1058`](https://github.com/opengovsg/FormSG/pull/1058)
- fix(deps): bump aws-sdk from 2.828.0 to 2.834.0 [`#1059`](https://github.com/opengovsg/FormSG/pull/1059)
- chore(deps-dev): bump eslint-plugin-typesafe from 0.4.0 to 0.5.2 [`#1060`](https://github.com/opengovsg/FormSG/pull/1060)
- test: mock DNS in webhooks tests [`#1056`](https://github.com/opengovsg/FormSG/pull/1056)
- fix(deps): bump helmet from 4.3.1 to 4.4.1 [`#1042`](https://github.com/opengovsg/FormSG/pull/1042)
- fix(deps): bump neverthrow from 3.2.0 to 4.0.1 [`#1041`](https://github.com/opengovsg/FormSG/pull/1041)
- chore(deps-dev): bump @types/node from 14.14.20 to 14.14.22 [`#1043`](https://github.com/opengovsg/FormSG/pull/1043)
- chore(deps-dev): bump husky from 4.3.7 to 4.3.8 [`#1033`](https://github.com/opengovsg/FormSG/pull/1033)
- chore: merge 4.55.0 into develop [`#1051`](https://github.com/opengovsg/FormSG/pull/1051)
- chore: bump version to 4.57.0 [`8649e1d`](https://github.com/opengovsg/FormSG/commit/8649e1dc5467180fb80e52595eb8bfed1f7933e7)

#### [v4.56.0](https://github.com/opengovsg/FormSG/compare/v4.55.0...v4.56.0)

> 4 February 2021

- fix: apply dropdown padding on whole table [`#1078`](https://github.com/opengovsg/FormSG/pull/1078)
- feat: add db migration scripts [`#1072`](https://github.com/opengovsg/FormSG/pull/1072)
- feat: filter deprecated fields from admin panel [`#1071`](https://github.com/opengovsg/FormSG/pull/1071)
- chore: log encrypt sub ID with request meta [`#1049`](https://github.com/opengovsg/FormSG/pull/1049)
- chore: bump version to 4.56.0 [`1d750d3`](https://github.com/opengovsg/FormSG/commit/1d750d354783cc59fade7463c50010260d257c05)
- build: empty commit to trigger build [`089fa17`](https://github.com/opengovsg/FormSG/commit/089fa17ff5135bd18357a58303cd70dc9244cf3a)

#### [v4.55.0](https://github.com/opengovsg/FormSG/compare/v4.54.0...v4.55.0)

> 26 January 2021

- refactor/polyfills: browser detection, other fixes for performance gains [`#1039`](https://github.com/opengovsg/FormSG/pull/1039)
- refactor/submit-form: reduce possibility of race conditions in submit-form controller [`#1045`](https://github.com/opengovsg/FormSG/pull/1045)
- fix: upgrade mongoose from 5.11.9 to 5.11.10 [`#1047`](https://github.com/opengovsg/FormSG/pull/1047)
- fix(deps): bump angular-translate-loader-partial from 2.18.3 to 2.18.4 [`#1037`](https://github.com/opengovsg/FormSG/pull/1037)
- chore(deps-dev): bump webpack from 4.43.0 to 4.46.0 [`#1035`](https://github.com/opengovsg/FormSG/pull/1035)
- chore: merge 4.54.0 into develop [`#1032`](https://github.com/opengovsg/FormSG/pull/1032)
- refactor: Minor refactoring of the submissions client factory [`#1040`](https://github.com/opengovsg/FormSG/pull/1040)
- chore: bump version to 4.55.0 [`cdb7355`](https://github.com/opengovsg/FormSG/commit/cdb7355a4ff694b07b6f4811f59059d9741f91b5)

#### [v4.54.0](https://github.com/opengovsg/FormSG/compare/v4.53.0...v4.54.0)

> 20 January 2021

- fix(deps): bump @sentry/integrations from 5.29.2 to 5.30.0 [`#1028`](https://github.com/opengovsg/FormSG/pull/1028)
- chore(deps-dev): bump csv-parse from 4.14.2 to 4.15.0 [`#1027`](https://github.com/opengovsg/FormSG/pull/1027)
- build/typescript-4.1.3: TypeScript version upgrade [`#1029`](https://github.com/opengovsg/FormSG/pull/1029)
- chore(deps-dev): bump eslint-plugin-typesafe from 0.3.0 to 0.4.0 [`#1026`](https://github.com/opengovsg/FormSG/pull/1026)
- fix(deps): bump libphonenumber-js from 1.9.6 to 1.9.8 [`#1024`](https://github.com/opengovsg/FormSG/pull/1024)
- chore(deps-dev): bump eslint-plugin-prettier from 3.3.0 to 3.3.1 [`#1025`](https://github.com/opengovsg/FormSG/pull/1025)
- fix(deps): bump aws-sdk from 2.818.0 to 2.828.0 [`#1014`](https://github.com/opengovsg/FormSG/pull/1014)
- chore(deps-dev): bump sinon from 9.2.2 to 9.2.3 [`#1012`](https://github.com/opengovsg/FormSG/pull/1012)
- fix(webhook): change type from any to void, re-order imports [`#1023`](https://github.com/opengovsg/FormSG/pull/1023)
- feat: remove Examples frontend reliance on batch job [`#1021`](https://github.com/opengovsg/FormSG/pull/1021)
- feat: remove landing page reliance on batch job [`#1020`](https://github.com/opengovsg/FormSG/pull/1020)
- chore(robots): disallow NLB crawler to parse beyond loading the frontend [`#1019`](https://github.com/opengovsg/FormSG/pull/1019)
- feat: Add cancel download attachment feature [`#1018`](https://github.com/opengovsg/FormSG/pull/1018)
- fix: incorrect mobile number placeholder [`#1017`](https://github.com/opengovsg/FormSG/pull/1017)
- fix(deps): bump twilio from 3.54.1 to 3.55.0 [`#1010`](https://github.com/opengovsg/FormSG/pull/1010)
- chore(deps-dev): bump @types/express-serve-static-core [`#1011`](https://github.com/opengovsg/FormSG/pull/1011)
- fix(deps): bump @sentry/browser from 5.29.2 to 5.30.0 [`#1002`](https://github.com/opengovsg/FormSG/pull/1002)
- fix(deps): bump neverthrow from 3.1.4 to 3.2.0 [`#1008`](https://github.com/opengovsg/FormSG/pull/1008)
- chore(deps-dev): bump @types/jest from 26.0.19 to 26.0.20 [`#989`](https://github.com/opengovsg/FormSG/pull/989)
- chore(deps-dev): bump @types/node from 14.14.14 to 14.14.20 [`#997`](https://github.com/opengovsg/FormSG/pull/997)
- chore(deps-dev): bump husky from 4.3.6 to 4.3.7 [`#1006`](https://github.com/opengovsg/FormSG/pull/1006)
- chore(deps-dev): bump @types/validator from 13.1.2 to 13.1.3 [`#1001`](https://github.com/opengovsg/FormSG/pull/1001)
- chore: merge 4.53.0 back to develop [`#1005`](https://github.com/opengovsg/FormSG/pull/1005)
- chore: bump version to 4.54.0 [`bbd8e0b`](https://github.com/opengovsg/FormSG/commit/bbd8e0b8af934df8b4d5032f945f4fba7a36eacb)

#### [v4.53.0](https://github.com/opengovsg/FormSG/compare/v4.52.1...v4.53.0)

> 14 January 2021

- chore(deps-dev): bump @types/convict from 5.2.1 to 5.2.2 [`#998`](https://github.com/opengovsg/FormSG/pull/998)
- feat/github - Landing page links to this repository [`#1000`](https://github.com/opengovsg/FormSG/pull/1000)
- feat/typesafe - Introduce no-await-without-trycatch [`#996`](https://github.com/opengovsg/FormSG/pull/996)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#994`](https://github.com/opengovsg/FormSG/pull/994)
- fix(deps): bump opossum from 5.1.1 to 5.1.2 [`#993`](https://github.com/opengovsg/FormSG/pull/993)
- chore(deps-dev): bump @types/puppeteer-core from 2.0.0 to 5.4.0 [`#963`](https://github.com/opengovsg/FormSG/pull/963)
- refactor: Add CsvRecord class instead of using adhoc CsvRecord struct [`#991`](https://github.com/opengovsg/FormSG/pull/991)
- fix(deps): bump fp-ts from 2.9.1 to 2.9.3 [`#992`](https://github.com/opengovsg/FormSG/pull/992)
- chore(deps-dev): bump core-js from 3.8.1 to 3.8.2 [`#990`](https://github.com/opengovsg/FormSG/pull/990)
- feat: Restore "Bulk Attachment Download Frontend (#640)" + webpack improvements [`#980`](https://github.com/opengovsg/FormSG/pull/980)
- chore(deps-dev): bump @typescript-eslint/parser from 4.11.0 to 4.12.0 [`#988`](https://github.com/opengovsg/FormSG/pull/988)
- chore(deps-dev): bump eslint from 7.16.0 to 7.17.0 [`#982`](https://github.com/opengovsg/FormSG/pull/982)
- fix(deps): bump helmet from 4.2.0 to 4.3.1 [`#964`](https://github.com/opengovsg/FormSG/pull/964)
- fix(deps): bump neverthrow from 3.1.2 to 3.1.4 [`#983`](https://github.com/opengovsg/FormSG/pull/983)
- chore: merge release 4.52.1 into develop [`#986`](https://github.com/opengovsg/FormSG/pull/986)
- chore: remove customLogo [`#979`](https://github.com/opengovsg/FormSG/pull/979)
- chore(deps-dev): bump eslint-config-prettier from 7.0.0 to 7.1.0 [`#973`](https://github.com/opengovsg/FormSG/pull/973)
- chore(deps-dev): bump @types/validator from 13.1.0 to 13.1.2 [`#974`](https://github.com/opengovsg/FormSG/pull/974)
- build: merge Release 4.52.0 into develop [`#978`](https://github.com/opengovsg/FormSG/pull/978)
- chore: bump version to 4.53.0 [`d58c730`](https://github.com/opengovsg/FormSG/commit/d58c7304f3446c7c6304fee7fd02028f1d476778)

#### [v4.52.1](https://github.com/opengovsg/FormSG/compare/v4.52.0...v4.52.1)

> 8 January 2021

- fix: Revert "Bulk Attachment Download Frontend (#640)" [`e258e9a`](https://github.com/opengovsg/FormSG/commit/e258e9a4abd59b53147e570ccf59f83891702610)
- chore: bump version to 4.52.1 [`ca01731`](https://github.com/opengovsg/FormSG/commit/ca01731c3ccbd9e6570a52ab6331450903230a1d)
- fix: Revert "fix(deps): bump boxicons from 1.8.0 to 1.8.1 (#926)" [`a14d514`](https://github.com/opengovsg/FormSG/commit/a14d514e439f75757064c59436d3c8f353785428)

#### [v4.52.0](https://github.com/opengovsg/FormSG/compare/v4.51.0...v4.52.0)

> 6 January 2021

- fix(deps): bump @opengovsg/ng-file-upload from 12.2.14 to 12.2.15 [`#965`](https://github.com/opengovsg/FormSG/pull/965)
- chore(deps-dev): bump eslint-plugin-simple-import-sort [`#966`](https://github.com/opengovsg/FormSG/pull/966)
- fix(AuthClientCtl): cancel timeout promise on page change [`#971`](https://github.com/opengovsg/FormSG/pull/971)
- Show OTP delay notification [`#748`](https://github.com/opengovsg/FormSG/pull/748)
- Bulk Attachment Download Frontend [`#640`](https://github.com/opengovsg/FormSG/pull/640)
- fix: upgrade neverthrow from 3.0.0 to 3.1.2 [`#968`](https://github.com/opengovsg/FormSG/pull/968)
- feat/type-safe: Encourage type-safe coding practices with eslint-plugin-typesafe [`#943`](https://github.com/opengovsg/FormSG/pull/943)
- feat: send SMS notification when submissions bounce [`#961`](https://github.com/opengovsg/FormSG/pull/961)
- chore(deps-dev): bump @opengovsg/mockpass from 2.6.0 to 2.6.1 [`#960`](https://github.com/opengovsg/FormSG/pull/960)
- chore(deps-dev): bump sinon from 9.2.1 to 9.2.2 [`#959`](https://github.com/opengovsg/FormSG/pull/959)
- fix(deps): bump mongoose from 5.11.8 to 5.11.9 [`#958`](https://github.com/opengovsg/FormSG/pull/958)
- chore(deps-dev): bump ts-node-dev from 1.0.0 to 1.1.1 [`#957`](https://github.com/opengovsg/FormSG/pull/957)
- fix(deps): bump aws-sdk from 2.817.0 to 2.818.0 [`#956`](https://github.com/opengovsg/FormSG/pull/956)
- chore(deps-dev): bump eslint from 7.14.0 to 7.16.0 [`#955`](https://github.com/opengovsg/FormSG/pull/955)
- fix(deps): bump @sentry/browser from 5.29.1 to 5.29.2 [`#951`](https://github.com/opengovsg/FormSG/pull/951)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin from 4.0.1 to 4.11.0 [`#927`](https://github.com/opengovsg/FormSG/pull/927)
- chore(deps-dev): bump @babel/plugin-transform-runtime [`#952`](https://github.com/opengovsg/FormSG/pull/952)
- fix(deps): bump aws-sdk from 2.805.0 to 2.817.0 [`#953`](https://github.com/opengovsg/FormSG/pull/953)
- fix(deps): bump nodemailer from 6.4.16 to 6.4.17 [`#954`](https://github.com/opengovsg/FormSG/pull/954)
- test: add Joi validation integration tests [`#933`](https://github.com/opengovsg/FormSG/pull/933)
- fix(deps): bump @sentry/integrations from 5.29.0 to 5.29.2 [`#946`](https://github.com/opengovsg/FormSG/pull/946)
- fix(deps): bump winston-cloudwatch from 2.4.0 to 2.5.0 [`#945`](https://github.com/opengovsg/FormSG/pull/945)
- refactor: migrate submissions controller to TypeScript [`#881`](https://github.com/opengovsg/FormSG/pull/881)
- chore(deps-dev): bump @typescript-eslint/parser from 4.10.0 to 4.11.0 [`#944`](https://github.com/opengovsg/FormSG/pull/944)
- fix(deps): bump axios from 0.21.0 to 0.21.1 [`#947`](https://github.com/opengovsg/FormSG/pull/947)
- chore(deps-dev): bump testcafe from 1.9.4 to 1.10.1 [`#942`](https://github.com/opengovsg/FormSG/pull/942)
- chore(deps-dev): bump ngrok from 3.3.0 to 3.4.0 [`#939`](https://github.com/opengovsg/FormSG/pull/939)
- chore(deps-dev): bump ts-node from 9.0.0 to 9.1.1 [`#937`](https://github.com/opengovsg/FormSG/pull/937)
- fix(deps): bump angular-ui-router from 1.0.28 to 1.0.29 [`#936`](https://github.com/opengovsg/FormSG/pull/936)
- build: merge Release 4.51.0 into develop [`#932`](https://github.com/opengovsg/FormSG/pull/932)
- test: add SPCP authentication integration tests [`#921`](https://github.com/opengovsg/FormSG/pull/921)
- fix(deps): bump boxicons from 1.8.0 to 1.8.1 [`#926`](https://github.com/opengovsg/FormSG/pull/926)
- fix(deps): bump @opengovsg/myinfo-gov-client from 2.1.2 to 2.1.3 [`#924`](https://github.com/opengovsg/FormSG/pull/924)
- chore(deps-dev): bump eslint-plugin-prettier from 3.1.4 to 3.3.0 [`#923`](https://github.com/opengovsg/FormSG/pull/923)
- chore(deps-dev): bump @babel/preset-env from 7.12.7 to 7.12.11 [`#925`](https://github.com/opengovsg/FormSG/pull/925)
- chore: bump version to 4.52.0 [`fc575f5`](https://github.com/opengovsg/FormSG/commit/fc575f5e567e7c1b4c79305379012587f8e14a1f)

#### [v4.51.0](https://github.com/opengovsg/FormSG/compare/v4.50.3...v4.51.0)

> 22 December 2020

- refactor: prepareEncryptSubmission to typescript [`#891`](https://github.com/opengovsg/FormSG/pull/891)
- build: merge 4.50.3 into develop [`#919`](https://github.com/opengovsg/FormSG/pull/919)
- fix: backend validation does not prevent responses on hidden fields [`#809`](https://github.com/opengovsg/FormSG/pull/809)
- fix: include noopener, noreferrer to &lt;a&gt; tags that open in a new page [`#916`](https://github.com/opengovsg/FormSG/pull/916)
- fix: upgrade to use latest Node v12 [`#879`](https://github.com/opengovsg/FormSG/pull/879)
- fix(deps): run snyk wizard [`#876`](https://github.com/opengovsg/FormSG/pull/876)
- fix(deps): bump fp-ts from 2.9.0 to 2.9.1 [`#914`](https://github.com/opengovsg/FormSG/pull/914)
- fix: add request metadata to email data error log [`#915`](https://github.com/opengovsg/FormSG/pull/915)
- docs(public-form): add warning comment to GET endpoint in case of API refactor [`#897`](https://github.com/opengovsg/FormSG/pull/897)
- fix(deps): bump twilio from 3.52.0 to 3.54.1 [`#913`](https://github.com/opengovsg/FormSG/pull/913)
- chore(deps-dev): bump csv-parse from 4.14.1 to 4.14.2 [`#911`](https://github.com/opengovsg/FormSG/pull/911)
- chore(deps-dev): bump @typescript-eslint/parser from 4.9.0 to 4.10.0 [`#910`](https://github.com/opengovsg/FormSG/pull/910)
- feat: harden rate limits [`#909`](https://github.com/opengovsg/FormSG/pull/909)
- fix: upgrade angular-moment from 1.2.0 to 1.3.0 [`#870`](https://github.com/opengovsg/FormSG/pull/870)
- chore(deps-dev): bump @types/node from 14.14.11 to 14.14.14 [`#900`](https://github.com/opengovsg/FormSG/pull/900)
- chore(deps-dev): bump @types/express-serve-static-core [`#905`](https://github.com/opengovsg/FormSG/pull/905)
- chore(deps-dev): bump @types/jest from 26.0.16 to 26.0.19 [`#906`](https://github.com/opengovsg/FormSG/pull/906)
- chore(deps-dev): bump core-js from 3.6.5 to 3.8.1 [`#907`](https://github.com/opengovsg/FormSG/pull/907)
- fix: upgrade intl-tel-input from 12.1.16 to 12.4.0 [`#866`](https://github.com/opengovsg/FormSG/pull/866)
- fix: upgrade sortablejs from 1.10.2 to 1.12.0 [`#865`](https://github.com/opengovsg/FormSG/pull/865)
- fix(deps): bump mongoose from 5.10.18 to 5.11.8 [`#889`](https://github.com/opengovsg/FormSG/pull/889)
- fix(deps): bump web-streams-polyfill from 2.1.1 to 3.0.1 [`#838`](https://github.com/opengovsg/FormSG/pull/838)
- chore: merge release v4.50.2 back into develop [`#895`](https://github.com/opengovsg/FormSG/pull/895)
- fix(deps): bump opossum from 5.0.2 to 5.1.1 [`#898`](https://github.com/opengovsg/FormSG/pull/898)
- fix(deps): bump @sentry/browser from 5.29.0 to 5.29.1 [`#899`](https://github.com/opengovsg/FormSG/pull/899)
- fix: upgrade fp-ts from 2.8.6 to 2.9.0 [`#896`](https://github.com/opengovsg/FormSG/pull/896)
- refactor: inline form permissions check for presigned POST URL endpoints [`#863`](https://github.com/opengovsg/FormSG/pull/863)
- chore(deps-dev): bump lint-staged from 10.5.2 to 10.5.3 [`#893`](https://github.com/opengovsg/FormSG/pull/893)
- fix(deps): bump uuid from 8.3.1 to 8.3.2 [`#892`](https://github.com/opengovsg/FormSG/pull/892)
- feat: add FIXED_LINE_OR_MOBILE numbers to pass homeno validation [`#886`](https://github.com/opengovsg/FormSG/pull/886)
- fix: upgrade angular-ui-router from 1.0.26 to 1.0.28 [`#868`](https://github.com/opengovsg/FormSG/pull/868)
- refactor: validateAndProcessEncryptSubmission to typescript [`#887`](https://github.com/opengovsg/FormSG/pull/887)
- fix(deps): bump @sentry/integrations from 5.27.4 to 5.29.0 [`#888`](https://github.com/opengovsg/FormSG/pull/888)
- chore(deps-dev): bump jest from 26.6.2 to 26.6.3 [`#890`](https://github.com/opengovsg/FormSG/pull/890)
- chore: merge release v4.50.1 into develop [`#884`](https://github.com/opengovsg/FormSG/pull/884)
- fix: upgrade twilio from 3.51.0 to 3.52.0 [`#869`](https://github.com/opengovsg/FormSG/pull/869)
- chore(deps-dev): bump husky from 4.3.5 to 4.3.6 [`#877`](https://github.com/opengovsg/FormSG/pull/877)
- chore(deps-dev): bump @babel/core from 7.12.3 to 7.12.10 [`#878`](https://github.com/opengovsg/FormSG/pull/878)
- chore: bump version to 4.51.0 [`f2facdb`](https://github.com/opengovsg/FormSG/commit/f2facdb7bf18472896495fec2090a0e368ff7d56)
- chore: bump version to 4.50.3 [`4b0ecec`](https://github.com/opengovsg/FormSG/commit/4b0ecec413c2176adaf5e82065486444bddc1c2f)

#### [v4.50.3](https://github.com/opengovsg/FormSG/compare/v4.50.2...v4.50.3)

> 21 December 2020

- build: release 4.50.3 - hotfix for undefined SPCP info [`#918`](https://github.com/opengovsg/FormSG/pull/918)
- build: release v4.50.2 hotfix [`#894`](https://github.com/opengovsg/FormSG/pull/894)
- build: release v4.50.1 - hotfix for email format validation [`#880`](https://github.com/opengovsg/FormSG/pull/880)
- build: release v4.50.0 [`#862`](https://github.com/opengovsg/FormSG/pull/862)
- build: release 4.49.1 [`#848`](https://github.com/opengovsg/FormSG/pull/848)
- build: release 4.49.0 [`#842`](https://github.com/opengovsg/FormSG/pull/842)
- build: release 4.48.2 - log errors in concatResponse [`#835`](https://github.com/opengovsg/FormSG/pull/835)
- build: Release v4.48.1 hotfix [`#766`](https://github.com/opengovsg/FormSG/pull/766)
- build: release v4.48.0 [`#760`](https://github.com/opengovsg/FormSG/pull/760)
- build: release 4.47.0 [`#715`](https://github.com/opengovsg/FormSG/pull/715)
- build: Release v4.46.1 hotfix [`#681`](https://github.com/opengovsg/FormSG/pull/681)
- build: Release v4.46.0 [`#653`](https://github.com/opengovsg/FormSG/pull/653)
- build: Release 4.45.1: hotfix recipient email input [`#647`](https://github.com/opengovsg/FormSG/pull/647)
- build: Release 4.45.0 [`#606`](https://github.com/opengovsg/FormSG/pull/606)
- build: release 4.44.0 [`#576`](https://github.com/opengovsg/FormSG/pull/576)
- build: release 4.43.2 [`#551`](https://github.com/opengovsg/FormSG/pull/551)
- build: Release 4.43.0 [`#529`](https://github.com/opengovsg/FormSG/pull/529)
- build: Release 4.42.0 [`#518`](https://github.com/opengovsg/FormSG/pull/518)
- build: Release 4.41.0 [`#493`](https://github.com/opengovsg/FormSG/pull/493)
- build: release v4.40.0 [`#460`](https://github.com/opengovsg/FormSG/pull/460)
- build: release v4.39.0 [`#434`](https://github.com/opengovsg/FormSG/pull/434)
- build: release v4.38.1 [`#423`](https://github.com/opengovsg/FormSG/pull/423)
- build: release v4.38.0 [`#414`](https://github.com/opengovsg/FormSG/pull/414)
- build: Release v4.37.1 [`#388`](https://github.com/opengovsg/FormSG/pull/388)
- build: Release v4.37.0 [`#381`](https://github.com/opengovsg/FormSG/pull/381)
- fix: release 4.35.1 hotfix - Return generic error instead of Joi error [`#333`](https://github.com/opengovsg/FormSG/pull/333)
- build: release 4.35.0 [`#320`](https://github.com/opengovsg/FormSG/pull/320)
- build: Release 4.34.1 - log all critical bounces [`#310`](https://github.com/opengovsg/FormSG/pull/310)
- feature: release 4.34.0 [`#297`](https://github.com/opengovsg/FormSG/pull/297)
- feat: Release 4.33.0 [`#239`](https://github.com/opengovsg/FormSG/pull/239)
- fix: Hotfix v4.32.1 -- split mail by semicolon in addition to comma when validating [`#222`](https://github.com/opengovsg/FormSG/pull/222)
- feat: Release v4.32.0 [`#201`](https://github.com/opengovsg/FormSG/pull/201)
- Release v4.31.0 - improve docs, log IP, fix tests [`#152`](https://github.com/opengovsg/FormSG/pull/152)
- Release 4.30.4  - revert filtering by submission ID [`#137`](https://github.com/opengovsg/FormSG/pull/137)
- build: Release 4.30.3 - Typescript migrations, filter storage mode responses by submission id [`#123`](https://github.com/opengovsg/FormSG/pull/123)
- Release 4.30.2 - fix AWS endpoint and /emailnotifications log group [`#78`](https://github.com/opengovsg/FormSG/pull/78)
- build: Release 4.30.1 - Fix field creation on old clients [`#74`](https://github.com/opengovsg/FormSG/pull/74)
- Release 4.30.0 - acknowledgement for secret key backup, TypeScript migrations [`#67`](https://github.com/opengovsg/FormSG/pull/67)
- build: empty commit to trigger PR build [`d0c6583`](https://github.com/opengovsg/FormSG/commit/d0c65838efa6731a0f10e89ff954c132b9f8b854)
- fix: return 401 for missing JWT [`e6c1947`](https://github.com/opengovsg/FormSG/commit/e6c19477b05fc4aed90b2db42916220aea2a263c)
- test: add tests for extractJwt [`16191a9`](https://github.com/opengovsg/FormSG/commit/16191a957be0dc7f63dc4221569fac2794b7d063)

#### [v4.50.2](https://github.com/opengovsg/FormSG/compare/v4.50.1...v4.50.2)

> 16 December 2020

- feat: update table field styling to not rely on multiple divs [`db03da3`](https://github.com/opengovsg/FormSG/commit/db03da33eca2fc0a6174ca58d7dd8b3cfadadcea)
- fix: email format validation should allow 126/163.com, align frontend and backend validation [`be35522`](https://github.com/opengovsg/FormSG/commit/be35522e15d20521f58fada7ed3164e6c0c0894d)
- chore: bump version to v4.50.2 [`1ac7be6`](https://github.com/opengovsg/FormSG/commit/1ac7be6cb69553d186ec194682ae25bd98318a8b)

#### [v4.50.1](https://github.com/opengovsg/FormSG/compare/v4.50.0...v4.50.1)

> 14 December 2020

- fix: email format validation should allow 126/163.com, align frontend and backend validation [`a577a5d`](https://github.com/opengovsg/FormSG/commit/a577a5d913f24094517c3d84c5902069fa2f623b)
- chore: bump version to 4.50.1 [`3fceed3`](https://github.com/opengovsg/FormSG/commit/3fceed38c939608588599b0f02a3182cd992869c)

#### [v4.50.0](https://github.com/opengovsg/FormSG/compare/v4.49.1...v4.50.0)

> 14 December 2020

- fix: Put email domain restriction behind verified-fields feature toggle [`#852`](https://github.com/opengovsg/FormSG/pull/852)
- chore(deps-dev): bump babel-loader from 8.2.1 to 8.2.2 [`#859`](https://github.com/opengovsg/FormSG/pull/859)
- fix(deps): bump angular-animate from 1.8.0 to 1.8.2 [`#860`](https://github.com/opengovsg/FormSG/pull/860)
- fix: run npm audit fix [`#858`](https://github.com/opengovsg/FormSG/pull/858)
- chore(deps-dev): bump @types/express-serve-static-core [`#841`](https://github.com/opengovsg/FormSG/pull/841)
- refactor/is-form-public: migrate isFormPublic middleware to TypeScript [`#791`](https://github.com/opengovsg/FormSG/pull/791)
- chore(deps-dev): bump @types/mongodb from 3.5.34 to 3.6.3 [`#839`](https://github.com/opengovsg/FormSG/pull/839)
- chore(deps-dev): bump @types/express from 4.17.8 to 4.17.9 [`#840`](https://github.com/opengovsg/FormSG/pull/840)
- refactor: migrate sendAdminEmail to TypeScript [`#781`](https://github.com/opengovsg/FormSG/pull/781)
- chore: improve logging when answer is undefined [`#856`](https://github.com/opengovsg/FormSG/pull/856)
- refactor: migrate saveMetadataToDb to TypeScript [`#778`](https://github.com/opengovsg/FormSG/pull/778)
- build: merge Release 4.49.1 into develop [`#850`](https://github.com/opengovsg/FormSG/pull/850)
- chore: bump version to v4.50.0 [`2158726`](https://github.com/opengovsg/FormSG/commit/2158726d39f55e69e6b54a72e06ef335f0f3e32b)

#### [v4.49.1](https://github.com/opengovsg/FormSG/compare/v4.49.0...v4.49.1)

> 10 December 2020

- feat: add typeguard for JWT payload [`7169cfb`](https://github.com/opengovsg/FormSG/commit/7169cfbb13aca6913344dcea5d350aa8363315dd)
- feat: enclose createEmailData in try-catch [`96d6399`](https://github.com/opengovsg/FormSG/commit/96d63994f705b5de2589531ad1579fb373c84341)
- chore: bump version to 4.49.1 [`ec7f0b6`](https://github.com/opengovsg/FormSG/commit/ec7f0b69ec7e2e989f538674110cebf497783471)

#### [v4.49.0](https://github.com/opengovsg/FormSG/compare/v4.48.2...v4.49.0)

> 10 December 2020

- fix: tear out response hash [`#837`](https://github.com/opengovsg/FormSG/pull/837)
- feat: add ie11 specific styling for new template forms [`#834`](https://github.com/opengovsg/FormSG/pull/834)
- refactor/core: migrate & rename core controller to HomeController in TypeScript [`#788`](https://github.com/opengovsg/FormSG/pull/788)
- refactor: convert Captcha to service [`#827`](https://github.com/opengovsg/FormSG/pull/827)
- build: merge 4.48.2 into develop [`#836`](https://github.com/opengovsg/FormSG/pull/836)
- chore: log errors from concatResponse [`#817`](https://github.com/opengovsg/FormSG/pull/817)
- fix: Travis Jest test not downloading mongo binary fast enough [`#826`](https://github.com/opengovsg/FormSG/pull/826)
- chore(deps-dev): bump @types/node from 14.14.10 to 14.14.11 [`#829`](https://github.com/opengovsg/FormSG/pull/829)
- fix(deps): bump @sentry/browser from 5.28.0 to 5.29.0 [`#831`](https://github.com/opengovsg/FormSG/pull/831)
- fix(deps): bump libphonenumber-js from 1.9.5 to 1.9.6 [`#832`](https://github.com/opengovsg/FormSG/pull/832)
- feat: misc UX fixes [`#833`](https://github.com/opengovsg/FormSG/pull/833)
- ref: migrate GET adminform/template endpoint to TypeScript [`#823`](https://github.com/opengovsg/FormSG/pull/823)
- refactor: migrate validate- and receiveEmailSubmission to TypeScript [`#755`](https://github.com/opengovsg/FormSG/pull/755)
- feat: improve email mode messaging [`#825`](https://github.com/opengovsg/FormSG/pull/825)
- fix: close create form modal when create form fails [`#824`](https://github.com/opengovsg/FormSG/pull/824)
- refactor: migrate decimal validator to ts [`#750`](https://github.com/opengovsg/FormSG/pull/750)
- refactor: migrate date validator to ts [`#749`](https://github.com/opengovsg/FormSG/pull/749)
- fix: wrap initDate in a new Date object to avoid reference to minDate [`#816`](https://github.com/opengovsg/FormSG/pull/816)
- ref: migrate transfer ownership flow to TypeScript [`#718`](https://github.com/opengovsg/FormSG/pull/718)
- chore(deps-dev): bump @opengovsg/mockpass from 2.5.6 to 2.6.0 [`#821`](https://github.com/opengovsg/FormSG/pull/821)
- fix(deps): bump aws-sdk from 2.802.0 to 2.805.0 [`#818`](https://github.com/opengovsg/FormSG/pull/818)
- chore(deps-dev): bump husky from 4.3.0 to 4.3.5 [`#819`](https://github.com/opengovsg/FormSG/pull/819)
- chore(deps-dev): bump eslint-plugin-simple-import-sort [`#820`](https://github.com/opengovsg/FormSG/pull/820)
- ref: migrate create new form api flow to TypeScript [`#806`](https://github.com/opengovsg/FormSG/pull/806)
- chore(deps-dev): bump @types/jest from 26.0.15 to 26.0.16 [`#812`](https://github.com/opengovsg/FormSG/pull/812)
- ref: migrate copy template form flow to TypeScript  [`#793`](https://github.com/opengovsg/FormSG/pull/793)
- fix(deps): bump validator from 13.1.17 to 13.5.1 [`#811`](https://github.com/opengovsg/FormSG/pull/811)
- ref: migrate duplicate admin form endpoint to TypeScript [`#789`](https://github.com/opengovsg/FormSG/pull/789)
- ref: migrate endpoint for getting admin form to TypeScript  [`#807`](https://github.com/opengovsg/FormSG/pull/807)
- chore(deps-dev): bump eslint-config-prettier from 6.15.0 to 7.0.0 [`#810`](https://github.com/opengovsg/FormSG/pull/810)
- chore: enhance jest test reliability [`#800`](https://github.com/opengovsg/FormSG/pull/800)
- docs: remove dangling commas from mongo scripts [`#794`](https://github.com/opengovsg/FormSG/pull/794)
- refactor: migrate prepareEmailSubmission to TypeScript [`#752`](https://github.com/opengovsg/FormSG/pull/752)
- chore(deps-dev): bump @types/node from 14.14.7 to 14.14.10 [`#813`](https://github.com/opengovsg/FormSG/pull/813)
- feat: tighten submission validation [`#751`](https://github.com/opengovsg/FormSG/pull/751)
- chore(deps-dev): bump @types/helmet from 0.0.48 to 4.0.0 [`#697`](https://github.com/opengovsg/FormSG/pull/697)
- fix(deps): bump whatwg-fetch from 3.4.1 to 3.5.0 [`#804`](https://github.com/opengovsg/FormSG/pull/804)
- chore(deps-dev): bump @types/express-serve-static-core [`#801`](https://github.com/opengovsg/FormSG/pull/801)
- chore(deps-dev): bump @typescript-eslint/parser from 4.7.0 to 4.9.0 [`#803`](https://github.com/opengovsg/FormSG/pull/803)
- chore(deps-dev): bump prettier from 2.2.0 to 2.2.1 [`#785`](https://github.com/opengovsg/FormSG/pull/785)
- fix(deps): bump libphonenumber-js from 1.7.55 to 1.9.5 [`#798`](https://github.com/opengovsg/FormSG/pull/798)
- fix(deps): bump neverthrow from 2.7.1 to 3.0.0 [`#797`](https://github.com/opengovsg/FormSG/pull/797)
- chore: improve default submission error message [`#796`](https://github.com/opengovsg/FormSG/pull/796)
- test: raise global statement threshold [`#795`](https://github.com/opengovsg/FormSG/pull/795)
- chore(deps-dev): bump type-fest from 0.18.0 to 0.20.2 [`#782`](https://github.com/opengovsg/FormSG/pull/782)
- fix(deps): bump aws-sdk from 2.783.0 to 2.802.0 [`#783`](https://github.com/opengovsg/FormSG/pull/783)
- fix(deps): bump file-saver from 2.0.2 to 2.0.5 [`#784`](https://github.com/opengovsg/FormSG/pull/784)
- chore: merge release v4.48.1 back into `develop` [`#776`](https://github.com/opengovsg/FormSG/pull/776)
- fix(deps): bump @sentry/browser from 5.27.3 to 5.28.0 [`#774`](https://github.com/opengovsg/FormSG/pull/774)
- chore(deps-dev): bump csv-parse from 4.12.0 to 4.14.1 [`#745`](https://github.com/opengovsg/FormSG/pull/745)
- ref: migrate DELETE /{formId}/adminform endpoint flow to TypeScript [`#753`](https://github.com/opengovsg/FormSG/pull/753)
- chore: bump version to 4.49.0 [`49702e3`](https://github.com/opengovsg/FormSG/commit/49702e3ff3e8ff3e9fccfd0adac5f8b6b346428b)

#### [v4.48.2](https://github.com/opengovsg/FormSG/compare/v4.48.1...v4.48.2)

> 9 December 2020

- build: release 4.48.2 - log errors in concatResponse [`#835`](https://github.com/opengovsg/FormSG/pull/835)
- chore: log errors from concatResponse [`#817`](https://github.com/opengovsg/FormSG/pull/817)
- build: Release v4.48.1 hotfix [`#766`](https://github.com/opengovsg/FormSG/pull/766)
- build: release v4.48.0 [`#760`](https://github.com/opengovsg/FormSG/pull/760)
- build: release 4.47.0 [`#715`](https://github.com/opengovsg/FormSG/pull/715)
- build: Release v4.46.1 hotfix [`#681`](https://github.com/opengovsg/FormSG/pull/681)
- build: Release v4.46.0 [`#653`](https://github.com/opengovsg/FormSG/pull/653)
- build: Release 4.45.1: hotfix recipient email input [`#647`](https://github.com/opengovsg/FormSG/pull/647)
- build: Release 4.45.0 [`#606`](https://github.com/opengovsg/FormSG/pull/606)
- build: release 4.44.0 [`#576`](https://github.com/opengovsg/FormSG/pull/576)
- build: release 4.43.2 [`#551`](https://github.com/opengovsg/FormSG/pull/551)
- build: Release 4.43.0 [`#529`](https://github.com/opengovsg/FormSG/pull/529)
- build: Release 4.42.0 [`#518`](https://github.com/opengovsg/FormSG/pull/518)
- build: Release 4.41.0 [`#493`](https://github.com/opengovsg/FormSG/pull/493)
- build: release v4.40.0 [`#460`](https://github.com/opengovsg/FormSG/pull/460)
- build: release v4.39.0 [`#434`](https://github.com/opengovsg/FormSG/pull/434)
- build: release v4.38.1 [`#423`](https://github.com/opengovsg/FormSG/pull/423)
- build: release v4.38.0 [`#414`](https://github.com/opengovsg/FormSG/pull/414)
- build: Release v4.37.1 [`#388`](https://github.com/opengovsg/FormSG/pull/388)
- build: Release v4.37.0 [`#381`](https://github.com/opengovsg/FormSG/pull/381)
- fix: release 4.35.1 hotfix - Return generic error instead of Joi error [`#333`](https://github.com/opengovsg/FormSG/pull/333)
- build: release 4.35.0 [`#320`](https://github.com/opengovsg/FormSG/pull/320)
- build: Release 4.34.1 - log all critical bounces [`#310`](https://github.com/opengovsg/FormSG/pull/310)
- feature: release 4.34.0 [`#297`](https://github.com/opengovsg/FormSG/pull/297)
- feat: Release 4.33.0 [`#239`](https://github.com/opengovsg/FormSG/pull/239)
- fix: Hotfix v4.32.1 -- split mail by semicolon in addition to comma when validating [`#222`](https://github.com/opengovsg/FormSG/pull/222)
- feat: Release v4.32.0 [`#201`](https://github.com/opengovsg/FormSG/pull/201)
- Release v4.31.0 - improve docs, log IP, fix tests [`#152`](https://github.com/opengovsg/FormSG/pull/152)
- Release 4.30.4  - revert filtering by submission ID [`#137`](https://github.com/opengovsg/FormSG/pull/137)
- build: Release 4.30.3 - Typescript migrations, filter storage mode responses by submission id [`#123`](https://github.com/opengovsg/FormSG/pull/123)
- Release 4.30.2 - fix AWS endpoint and /emailnotifications log group [`#78`](https://github.com/opengovsg/FormSG/pull/78)
- build: Release 4.30.1 - Fix field creation on old clients [`#74`](https://github.com/opengovsg/FormSG/pull/74)
- Release 4.30.0 - acknowledgement for secret key backup, TypeScript migrations [`#67`](https://github.com/opengovsg/FormSG/pull/67)
- chore: bump version to 4.48.2 [`5cd7078`](https://github.com/opengovsg/FormSG/commit/5cd70788e6250239a838ba64b7168ff347e26aae)
- build: Release 4.43.1 - Allow edits to prefilled textfields, tighten checks for protected routes [`b55e5d5`](https://github.com/opengovsg/FormSG/commit/b55e5d5be4412a620feefc52bf360914c33a8bc7)
- build: Merge pull request #348 from opengovsg/release-4.36.0 [`211efe7`](https://github.com/opengovsg/FormSG/commit/211efe7aac19d9b5b7b18af67f3707f47d138f96)

#### [v4.48.1](https://github.com/opengovsg/FormSG/compare/v4.48.0...v4.48.1)

> 1 December 2020

- Revert "fix: backend validation does not prevent responses on hidden fields (#736)" [`fead8ce`](https://github.com/opengovsg/FormSG/commit/fead8ce6011003660d0269ceeffba8aaae09ab0a)
- chore: bump version to v4.48.1 [`7e6267d`](https://github.com/opengovsg/FormSG/commit/7e6267d6b291b2f43901ebf9266276823bfda580)

#### [v4.48.0](https://github.com/opengovsg/FormSG/compare/v4.47.0...v4.48.0)

> 1 December 2020

- chore: add Go and Postman tips on Share tab [`#759`](https://github.com/opengovsg/FormSG/pull/759)
- fix: backend validation does not prevent responses on hidden fields [`#736`](https://github.com/opengovsg/FormSG/pull/736)
- fix(deps): bump mongoose from 5.10.15 to 5.10.18 [`#758`](https://github.com/opengovsg/FormSG/pull/758)
- fix(deps): bump celebrate from 13.0.3 to 13.0.4 [`#756`](https://github.com/opengovsg/FormSG/pull/756)
- chore(deps-dev): bump @types/mongoose from 5.10.0 to 5.10.1 [`#746`](https://github.com/opengovsg/FormSG/pull/746)
- chore(deps-dev): bump ts-mock-imports from 1.3.0 to 1.3.1 [`#747`](https://github.com/opengovsg/FormSG/pull/747)
- chore: update travis to have multiple ci stages [`#742`](https://github.com/opengovsg/FormSG/pull/742)
- ref: migrate get feedback flow to TypeScript [`#735`](https://github.com/opengovsg/FormSG/pull/735)
- fix(deps): bump opossum from 5.0.1 to 5.0.2 [`#738`](https://github.com/opengovsg/FormSG/pull/738)
- chore(deps-dev): bump @babel/preset-env from 7.12.1 to 7.12.7 [`#740`](https://github.com/opengovsg/FormSG/pull/740)
- chore(deps-dev): bump eslint from 7.13.0 to 7.14.0 [`#741`](https://github.com/opengovsg/FormSG/pull/741)
- ref: migrate stream feedback flow to TypeScript [`#733`](https://github.com/opengovsg/FormSG/pull/733)
- refactor(field-validation): simplify [`#734`](https://github.com/opengovsg/FormSG/pull/734)
- feat(utils): add exhaustive switch case typeguard [`#729`](https://github.com/opengovsg/FormSG/pull/729)
- feat: remove .oa file from allowed file types [`#731`](https://github.com/opengovsg/FormSG/pull/731)
- fix(deps): bump express-rate-limit from 5.1.3 to 5.2.3 [`#726`](https://github.com/opengovsg/FormSG/pull/726)
- fix(deps): bump angular-messages from 1.8.1 to 1.8.2 [`#725`](https://github.com/opengovsg/FormSG/pull/725)
- fix(deps): bump winston-cloudwatch from 2.3.2 to 2.4.0 [`#728`](https://github.com/opengovsg/FormSG/pull/728)
- refactor: migrate mobile number validator to ts [`#713`](https://github.com/opengovsg/FormSG/pull/713)
- chore(deps-dev): bump ts-jest from 26.4.1 to 26.4.4 [`#720`](https://github.com/opengovsg/FormSG/pull/720)
- refactor: migrate rating validator to ts  [`#724`](https://github.com/opengovsg/FormSG/pull/724)
- refactor: migrate radio button validator to ts  [`#723`](https://github.com/opengovsg/FormSG/pull/723)
- feat: migrate get encrypt metadata endpoint controller to TypeScript [`#711`](https://github.com/opengovsg/FormSG/pull/711)
- fix(AdminFormRoutes): add Joi validation on /submission endpoint [`#712`](https://github.com/opengovsg/FormSG/pull/712)
- chore(deps-dev): bump prettier from 2.1.2 to 2.2.0 [`#709`](https://github.com/opengovsg/FormSG/pull/709)
- chore(deps-dev): bump stylelint from 13.6.1 to 13.8.0 [`#721`](https://github.com/opengovsg/FormSG/pull/721)
- chore(deps-dev): bump lint-staged from 10.5.1 to 10.5.2 [`#722`](https://github.com/opengovsg/FormSG/pull/722)
- docs: add script for unlisting array of forms [`#714`](https://github.com/opengovsg/FormSG/pull/714)
- build: merge release 4.47.0 into develop [`#719`](https://github.com/opengovsg/FormSG/pull/719)
- chore: bump version to v4.48.0 [`24866f6`](https://github.com/opengovsg/FormSG/commit/24866f66ae6c95f56ab59a7f5e0cc7db6ba1121a)
- fix: skip travis artifact cleanup [`3bb2d2b`](https://github.com/opengovsg/FormSG/commit/3bb2d2b2875d44dbbef93ecde30597584969ef3e)

#### [v4.47.0](https://github.com/opengovsg/FormSG/compare/v4.46.1...v4.47.0)

> 1 December 2020

- fix: convert field ID to string for admin preview MyInfo [`#717`](https://github.com/opengovsg/FormSG/pull/717)
- feat: Increase attachment size options [`#692`](https://github.com/opengovsg/FormSG/pull/692)
- ref: migrate feedback/count endpoint handler flow to TypeScript [`#706`](https://github.com/opengovsg/FormSG/pull/706)
- chore(deps-dev): bump sinon from 9.2.0 to 9.2.1 [`#710`](https://github.com/opengovsg/FormSG/pull/710)
- chore(deps-dev): bump @opengovsg/mockpass from 2.5.5 to 2.5.6 [`#708`](https://github.com/opengovsg/FormSG/pull/708)
- ref: extract assert permission levels helper functions [`#703`](https://github.com/opengovsg/FormSG/pull/703)
- refactor: migrate Singpass and Corppass code to TypeScript [`#701`](https://github.com/opengovsg/FormSG/pull/701)
- refactor: migrate home phone number validator to ts [`#704`](https://github.com/opengovsg/FormSG/pull/704)
- refactor: use neverthrow for exceptions [`#634`](https://github.com/opengovsg/FormSG/pull/634)
- fix: check duplicate MyInfo fields [`#702`](https://github.com/opengovsg/FormSG/pull/702)
- refactor: migrate utils/permission-levels to admin-form.types [`#694`](https://github.com/opengovsg/FormSG/pull/694)
- ref: migrate get single encrypt submission flow to TypeScript [`#670`](https://github.com/opengovsg/FormSG/pull/670)
- chore(deps-dev): bump @types/mongodb from 3.5.33 to 3.5.34 [`#700`](https://github.com/opengovsg/FormSG/pull/700)
- fix(deps): bump twilio from 3.50.0 to 3.51.0 [`#699`](https://github.com/opengovsg/FormSG/pull/699)
- chore(deps-dev): bump jasmine-core from 3.5.0 to 3.6.0 [`#698`](https://github.com/opengovsg/FormSG/pull/698)
- fix(deps): bump angular-resource from 1.8.1 to 1.8.2 [`#689`](https://github.com/opengovsg/FormSG/pull/689)
- feat: update TOU + PP, update public form footer [`#682`](https://github.com/opengovsg/FormSG/pull/682)
- feat: add feature request link in admin navbar [`#676`](https://github.com/opengovsg/FormSG/pull/676)
- build: revert "feat: Increase attachment size options (#668)" [`#691`](https://github.com/opengovsg/FormSG/pull/691)
- fix(deps): bump @sentry/integrations from 5.27.3 to 5.27.4 [`#688`](https://github.com/opengovsg/FormSG/pull/688)
- chore(deps-dev): bump htmlhint from 0.14.1 to 0.14.2 [`#687`](https://github.com/opengovsg/FormSG/pull/687)
- chore(deps-dev): bump eslint-plugin-jest from 24.0.2 to 24.1.3 [`#685`](https://github.com/opengovsg/FormSG/pull/685)
- feat: introduce CodeQL static analyzer [`#655`](https://github.com/opengovsg/FormSG/pull/655)
- chore: merge Release v4.46.1 hotfix into develop [`#684`](https://github.com/opengovsg/FormSG/pull/684)
- feat: Increase attachment size options [`#668`](https://github.com/opengovsg/FormSG/pull/668)
- refactor: extract temporary types into express.locals [`#683`](https://github.com/opengovsg/FormSG/pull/683)
- fix(deps): bump jwt-decode from 3.1.1 to 3.1.2 [`#674`](https://github.com/opengovsg/FormSG/pull/674)
- fix(deps): bump mongoose from 5.10.14 to 5.10.15 [`#673`](https://github.com/opengovsg/FormSG/pull/673)
- fix(deps): bump fp-ts from 2.8.5 to 2.8.6 [`#672`](https://github.com/opengovsg/FormSG/pull/672)
- feat: change 'Verified?' on SMS config to 'OTP verification' [`#678`](https://github.com/opengovsg/FormSG/pull/678)
- fix(deps): bump moment-timezone from 0.5.31 to 0.5.32 [`#675`](https://github.com/opengovsg/FormSG/pull/675)
- fix(deps): bump angular-sanitize from 1.8.1 to 1.8.2 [`#671`](https://github.com/opengovsg/FormSG/pull/671)
- chore: merge release v4.46.0 back into develop [`#669`](https://github.com/opengovsg/FormSG/pull/669)
- chore(deps-dev): bump @types/mongodb from 3.5.27 to 3.5.33 [`#661`](https://github.com/opengovsg/FormSG/pull/661)
- chore(deps-dev): bump @types/ejs from 3.0.4 to 3.0.5 [`#660`](https://github.com/opengovsg/FormSG/pull/660)
- fix(deps): bump axios from 0.20.0 to 0.21.0 [`#658`](https://github.com/opengovsg/FormSG/pull/658)
- chore(deps-dev): bump lint-staged from 10.4.0 to 10.5.1 [`#657`](https://github.com/opengovsg/FormSG/pull/657)
- build: add lockfile-lint to CI [`#651`](https://github.com/opengovsg/FormSG/pull/651)
- chore: bump version to 4.47.0 [`f334474`](https://github.com/opengovsg/FormSG/commit/f334474fd5c251b683f0c78fcb5af643d7cc30cd)

#### [v4.46.1](https://github.com/opengovsg/FormSG/compare/v4.46.0...v4.46.1)

> 19 November 2020

- fix: check for undefined-ness on attachmentMetadata [`46d3357`](https://github.com/opengovsg/FormSG/commit/46d335785f51f40722ec0ba87510a17e7cf82edd)
- chore: bump version to v4.46.1 [`375df4f`](https://github.com/opengovsg/FormSG/commit/375df4f23a4a9253a50df6bdb1905cfcb40d83f2)
- fix: early return on undefined verification signature [`e67bb8b`](https://github.com/opengovsg/FormSG/commit/e67bb8b1fc12e41c7c9cf1347a52ed7e30f2fbf5)

#### [v4.46.0](https://github.com/opengovsg/FormSG/compare/v4.45.0...v4.46.0)

> 18 November 2020

- chore: use travis_retry to retry flaky tests automatically [`#641`](https://github.com/opengovsg/FormSG/pull/641)
- refactor: migrate MyInfo functionality to TypeScript [`#560`](https://github.com/opengovsg/FormSG/pull/560)
- feat: upgrade spcp-auth-client [`#649`](https://github.com/opengovsg/FormSG/pull/649)
- feat: allow .oa files to be attached [`#650`](https://github.com/opengovsg/FormSG/pull/650)
- fix(deps): bump mongoose from 5.10.10 to 5.10.14 [`#645`](https://github.com/opengovsg/FormSG/pull/645)
- chore: merge release 4.45.1 hotfix back to develop [`#648`](https://github.com/opengovsg/FormSG/pull/648)
- refactor: migrate NRIC validator to TypeScript [`#639`](https://github.com/opengovsg/FormSG/pull/639)
- ref: migrate streamEncryptedResponses flow to Typescript [`#615`](https://github.com/opengovsg/FormSG/pull/615)
- chore(deps-dev): bump eslint-plugin-simple-import-sort from 5.0.3 to 6.0.0 [`#646`](https://github.com/opengovsg/FormSG/pull/646)
- chore(deps-dev): bump @types/mongoose from 5.7.37 to 5.10.0 [`#644`](https://github.com/opengovsg/FormSG/pull/644)
- chore(deps-dev): bump eslint from 7.12.1 to 7.13.0 [`#643`](https://github.com/opengovsg/FormSG/pull/643)
- ref: migrate fetch form submission counts flow to Typescript [`#592`](https://github.com/opengovsg/FormSG/pull/592)
- fix: resolve &amp; in url upon redirect, shift prefill to textfield component [`#569`](https://github.com/opengovsg/FormSG/pull/569)
- feat(monitoring): add memory monitoring to EC2 instances [`#620`](https://github.com/opengovsg/FormSG/pull/620)
- ref: migrate createPresignedPost endpoint for logos to TypeScript  [`#607`](https://github.com/opengovsg/FormSG/pull/607)
- fix: package.json & package-lock.json to reduce vulnerabilities [`#637`](https://github.com/opengovsg/FormSG/pull/637)
- fix(deps): bump @sentry/browser from 5.24.2 to 5.27.3 [`#631`](https://github.com/opengovsg/FormSG/pull/631)
- fix(deps): bump helmet from 4.1.1 to 4.2.0 [`#624`](https://github.com/opengovsg/FormSG/pull/624)
- style: make transfer ownership email more prominent [`#630`](https://github.com/opengovsg/FormSG/pull/630)
- fix(deps): bump angular from 1.8.0 to 1.8.2 [`#633`](https://github.com/opengovsg/FormSG/pull/633)
- chore(deps-dev): bump babel-loader from 8.1.0 to 8.2.1 [`#625`](https://github.com/opengovsg/FormSG/pull/625)
- chore(deps-dev): bump testcafe from 1.8.6 to 1.9.4 [`#632`](https://github.com/opengovsg/FormSG/pull/632)
- ref: migrate createPresignedPost endpoint for images to TypeScript [`#604`](https://github.com/opengovsg/FormSG/pull/604)
- fix(deps): bump uuid from 8.3.0 to 8.3.1 [`#626`](https://github.com/opengovsg/FormSG/pull/626)
- chore(deps-dev): bump supertest from 5.0.0 to 6.0.1 [`#622`](https://github.com/opengovsg/FormSG/pull/622)
- fix(deps): bump jwt-decode from 2.2.0 to 3.1.1 [`#594`](https://github.com/opengovsg/FormSG/pull/594)
- test: enable local e2e tests [`#616`](https://github.com/opengovsg/FormSG/pull/616)
- chore(deps-dev): bump @types/mongoose from 5.7.36 to 5.7.37 [`#597`](https://github.com/opengovsg/FormSG/pull/597)
- refactor: convert req.hashedFields to Set [`#617`](https://github.com/opengovsg/FormSG/pull/617)
- feat: Backend implementation for bulk attachment downloading [`#555`](https://github.com/opengovsg/FormSG/pull/555)
- fix(deps): bump angular-aria from 1.8.0 to 1.8.2 [`#619`](https://github.com/opengovsg/FormSG/pull/619)
- fix: use maildev for dev environment emails [`#613`](https://github.com/opengovsg/FormSG/pull/613)
- refactor: convert errors.server.controller to typescript utility function [`#602`](https://github.com/opengovsg/FormSG/pull/602)
- chore(deps-dev): bump @typescript-eslint/parser from 4.5.0 to 4.7.0 [`#610`](https://github.com/opengovsg/FormSG/pull/610)
- fix: add required env vars for MyInfo [`#612`](https://github.com/opengovsg/FormSG/pull/612)
- chore(deps-dev): bump @types/node from 14.14.6 to 14.14.7 [`#611`](https://github.com/opengovsg/FormSG/pull/611)
- build: merge release 4.45.0 into develop [`#608`](https://github.com/opengovsg/FormSG/pull/608)
- ref: migrate inline queries for retrieval of submissions metadata to model static methods [`#601`](https://github.com/opengovsg/FormSG/pull/601)
- chore: bump version to v4.46.0 [`bcdcf03`](https://github.com/opengovsg/FormSG/commit/bcdcf03afdbffb3562386129c793dee5b459b321)
- chore: bump version to 4.45.1 [`d2ec536`](https://github.com/opengovsg/FormSG/commit/d2ec536e5154c9459b97d6977724928dc68e2a19)
- fix: add minimal polyfill for ie11 in decryption worker [`a9d2068`](https://github.com/opengovsg/FormSG/commit/a9d2068d70c61c09910599a37bb8d5e14ead2ffc)

#### [v4.45.0](https://github.com/opengovsg/FormSG/compare/v4.44.0...v4.45.0)

> 10 November 2020

- feat: update landing page footer [`#584`](https://github.com/opengovsg/FormSG/pull/584)
- chore: set datepicker default view to minimum date [`#574`](https://github.com/opengovsg/FormSG/pull/574)
- fix(deps): bump @sentry/integrations from 5.25.0 to 5.27.3 [`#600`](https://github.com/opengovsg/FormSG/pull/600)
- chore(deps-dev): bump @babel/preset-env from 7.11.5 to 7.12.1 [`#599`](https://github.com/opengovsg/FormSG/pull/599)
- chore(deps-dev): bump axios-mock-adapter from 1.18.2 to 1.19.0 [`#598`](https://github.com/opengovsg/FormSG/pull/598)
- refactor: migrate GET /adminform endpoint to Typescript [`#575`](https://github.com/opengovsg/FormSG/pull/575)
- refactor: validate MyInfo env vars using Convict [`#559`](https://github.com/opengovsg/FormSG/pull/559)
- feat: display a Toast when reCAPTCHA fails while users are filling up a form [`#582`](https://github.com/opengovsg/FormSG/pull/582)
- feat: move public spcp login form messaging [`#589`](https://github.com/opengovsg/FormSG/pull/589)
- fix: overflow when printing responses [`#585`](https://github.com/opengovsg/FormSG/pull/585)
- feat: use auth middleware to protect routes [`#568`](https://github.com/opengovsg/FormSG/pull/568)
- refactor: hash uinFin in domain layer [`#596`](https://github.com/opengovsg/FormSG/pull/596)
- chore(deps-dev): bump @types/node from 14.11.2 to 14.14.6 [`#588`](https://github.com/opengovsg/FormSG/pull/588)
- chore(deps-dev): bump ngrok from 3.2.7 to 3.3.0 [`#578`](https://github.com/opengovsg/FormSG/pull/578)
- fix(deps): bump angular-cookies from 1.8.1 to 1.8.2 [`#590`](https://github.com/opengovsg/FormSG/pull/590)
- feat: upgrade myinfo-gov-client [`#593`](https://github.com/opengovsg/FormSG/pull/593)
- chore(deps-dev): bump jasmine from 3.6.2 to 3.6.3 [`#587`](https://github.com/opengovsg/FormSG/pull/587)
- feat: deprecate MYINFO_APP_KEY [`#557`](https://github.com/opengovsg/FormSG/pull/557)
- feat: remove exclamation when user updates contact [`#586`](https://github.com/opengovsg/FormSG/pull/586)
- chore(deps-dev): bump eslint-plugin-import from 2.22.0 to 2.22.1 [`#580`](https://github.com/opengovsg/FormSG/pull/580)
- chore: merge release 4.44.0 into develop [`#581`](https://github.com/opengovsg/FormSG/pull/581)
- chore(deps-dev): bump jest from 26.5.3 to 26.6.2 [`#570`](https://github.com/opengovsg/FormSG/pull/570)
- refactor: convert MyInfo hash update to static domain method [`#562`](https://github.com/opengovsg/FormSG/pull/562)
- chore: shift webhook field to bottom of settings page, update copy [`#553`](https://github.com/opengovsg/FormSG/pull/553)
- chore: bump version to 4.45.0 [`c8d3463`](https://github.com/opengovsg/FormSG/commit/c8d346350949050c2eb87d5564d9e3ba623a5956)

#### [v4.44.0](https://github.com/opengovsg/FormSG/compare/v4.43.2...v4.44.0)

> 3 November 2020

- build: release 4.44.0 [`#576`](https://github.com/opengovsg/FormSG/pull/576)
- style: fix ie11 incorrectly resizing modal due to overflow [`#577`](https://github.com/opengovsg/FormSG/pull/577)
- fix(deps): upgrade Chromium and puppeteer-core [`#572`](https://github.com/opengovsg/FormSG/pull/572)
- fix(deps): bump fp-ts from 2.8.3 to 2.8.5 [`#567`](https://github.com/opengovsg/FormSG/pull/567)
- chore(deps-dev): bump @babel/core from 7.11.6 to 7.12.3 [`#536`](https://github.com/opengovsg/FormSG/pull/536)
- feat: add examples module to handle /examples endpoints  [`#412`](https://github.com/opengovsg/FormSG/pull/412)
- fix(deps): bump aws-sdk from 2.770.0 to 2.783.0 [`#561`](https://github.com/opengovsg/FormSG/pull/561)
- refactor: remove unused verified mobile beta check [`#556`](https://github.com/opengovsg/FormSG/pull/556)
- refactor: create initial PublicFormController for handling feedback submission [`#525`](https://github.com/opengovsg/FormSG/pull/525)
- refactor: remove unused SPCP factory function [`#558`](https://github.com/opengovsg/FormSG/pull/558)
- fix(deps): bump @opengovsg/spcp-auth-client from 1.3.5 to 1.3.6 [`#535`](https://github.com/opengovsg/FormSG/pull/535)
- chore(deps-dev): bump @types/jest from 26.0.14 to 26.0.15 [`#534`](https://github.com/opengovsg/FormSG/pull/534)
- chore(deps-dev): bump eslint-config-prettier from 6.12.0 to 6.15.0 [`#526`](https://github.com/opengovsg/FormSG/pull/526)
- build: merge release 4.43.2 into develop [`#552`](https://github.com/opengovsg/FormSG/pull/552)
- build: release 4.43.2 [`#551`](https://github.com/opengovsg/FormSG/pull/551)
- build: Release 4.43.0 [`#529`](https://github.com/opengovsg/FormSG/pull/529)
- build: Release 4.42.0 [`#518`](https://github.com/opengovsg/FormSG/pull/518)
- build: Release 4.41.0 [`#493`](https://github.com/opengovsg/FormSG/pull/493)
- build: release v4.40.0 [`#460`](https://github.com/opengovsg/FormSG/pull/460)
- build: release v4.39.0 [`#434`](https://github.com/opengovsg/FormSG/pull/434)
- build: release v4.38.1 [`#423`](https://github.com/opengovsg/FormSG/pull/423)
- build: release v4.38.0 [`#414`](https://github.com/opengovsg/FormSG/pull/414)
- build: Release v4.37.1 [`#388`](https://github.com/opengovsg/FormSG/pull/388)
- build: Release v4.37.0 [`#381`](https://github.com/opengovsg/FormSG/pull/381)
- fix: release 4.35.1 hotfix - Return generic error instead of Joi error [`#333`](https://github.com/opengovsg/FormSG/pull/333)
- build: release 4.35.0 [`#320`](https://github.com/opengovsg/FormSG/pull/320)
- build: Release 4.34.1 - log all critical bounces [`#310`](https://github.com/opengovsg/FormSG/pull/310)
- feature: release 4.34.0 [`#297`](https://github.com/opengovsg/FormSG/pull/297)
- feat: Release 4.33.0 [`#239`](https://github.com/opengovsg/FormSG/pull/239)
- fix: Hotfix v4.32.1 -- split mail by semicolon in addition to comma when validating [`#222`](https://github.com/opengovsg/FormSG/pull/222)
- feat: Release v4.32.0 [`#201`](https://github.com/opengovsg/FormSG/pull/201)
- Release v4.31.0 - improve docs, log IP, fix tests [`#152`](https://github.com/opengovsg/FormSG/pull/152)
- Release 4.30.4  - revert filtering by submission ID [`#137`](https://github.com/opengovsg/FormSG/pull/137)
- build: Release 4.30.3 - Typescript migrations, filter storage mode responses by submission id [`#123`](https://github.com/opengovsg/FormSG/pull/123)
- Release 4.30.2 - fix AWS endpoint and /emailnotifications log group [`#78`](https://github.com/opengovsg/FormSG/pull/78)
- build: Release 4.30.1 - Fix field creation on old clients [`#74`](https://github.com/opengovsg/FormSG/pull/74)
- Release 4.30.0 - acknowledgement for secret key backup, TypeScript migrations [`#67`](https://github.com/opengovsg/FormSG/pull/67)
- chore: bump version to 4.44.0 [`03f24e4`](https://github.com/opengovsg/FormSG/commit/03f24e4124ad0aefd54f9360354ec2e4bd7be14e)
- build: Release 4.43.1 - Allow edits to prefilled textfields, tighten checks for protected routes [`b55e5d5`](https://github.com/opengovsg/FormSG/commit/b55e5d5be4412a620feefc52bf360914c33a8bc7)
- build: Merge pull request #348 from opengovsg/release-4.36.0 [`211efe7`](https://github.com/opengovsg/FormSG/commit/211efe7aac19d9b5b7b18af67f3707f47d138f96)

#### [v4.43.2](https://github.com/opengovsg/FormSG/compare/v4.43.1...v4.43.2)

> 30 October 2020

- fix(prefill): implement flag to restrict prefillable form fields and disallow prefilling for myinfo fields [`#550`](https://github.com/opengovsg/FormSG/pull/550)
- chore: bump version to v4.43.2 [`1a79111`](https://github.com/opengovsg/FormSG/commit/1a7911123004b437f38008e267a9e324729aa5ed)
- build: merge 4.43.1 to develop branch [`6942881`](https://github.com/opengovsg/FormSG/commit/694288184b920a60a7a1cd3baf2bd66dc42bb0fc)

#### [v4.43.1](https://github.com/opengovsg/FormSG/compare/v4.43.0...v4.43.1)

> 29 October 2020

- fix(prefill): do not disable textfield due to phishing concerns [`#540`](https://github.com/opengovsg/FormSG/pull/540)
- build: merge Release 4.43.0 to develop [`#537`](https://github.com/opengovsg/FormSG/pull/537)
- feat: tighten isUserInSession conditional for protected routes [`#532`](https://github.com/opengovsg/FormSG/pull/532)
- fix: local builds failing to transpile due to breaking change in tsnd + Travis JS heap increase [`#533`](https://github.com/opengovsg/FormSG/pull/533)
- chore(deps-dev): bump eslint from 7.10.0 to 7.12.1 [`#520`](https://github.com/opengovsg/FormSG/pull/520)
- test: add integration tests for /billing endpoint [`#514`](https://github.com/opengovsg/FormSG/pull/514)
- fix(deps): bump angular-translate from 2.18.2 to 2.18.3 [`#522`](https://github.com/opengovsg/FormSG/pull/522)
- build: release 4.43.1 [`9d9e42a`](https://github.com/opengovsg/FormSG/commit/9d9e42a57340e5cd9b244a65a1a522f64b05c19d)

#### [v4.43.0](https://github.com/opengovsg/FormSG/compare/v4.42.0...v4.43.0)

> 28 October 2020

- feat: stealth textfield prefill feature from query parameters [`#524`](https://github.com/opengovsg/FormSG/pull/524)
- build: merge Release 4.42.0 into develop [`#523`](https://github.com/opengovsg/FormSG/pull/523)
- build: Release 4.42.0 hotfix [`#519`](https://github.com/opengovsg/FormSG/pull/519)
- chore: bump version to v4.43.0 [`56e0bd8`](https://github.com/opengovsg/FormSG/commit/56e0bd8b458c958d360a85a9ce3ecadfc1a17560)
- fix: disable restrict email domains toggle if no otp verification [`6b3348e`](https://github.com/opengovsg/FormSG/commit/6b3348ea8112fb56559093bc0b2f7d1f82e5fcc8)

#### [v4.42.0](https://github.com/opengovsg/FormSG/compare/v4.41.0...v4.42.0)

> 27 October 2020

- fix(deps): bump twilio from 3.49.3 to 3.50.0 [`#479`](https://github.com/opengovsg/FormSG/pull/479)
- chore(deps-dev): bump ts-node-dev from 1.0.0-pre.49 to 1.0.0 [`#510`](https://github.com/opengovsg/FormSG/pull/510)
- chore(deps-dev): bump jasmine from 3.6.1 to 3.6.2 [`#508`](https://github.com/opengovsg/FormSG/pull/508)
- chore: fix node version used to 12.18.4 to be consistent [`#516`](https://github.com/opengovsg/FormSG/pull/516)
- feat: log create form failure on GA [`#505`](https://github.com/opengovsg/FormSG/pull/505)
- fix(deps): unpin and bump mongoose from 5.10.0 to 5.10.10 [`#513`](https://github.com/opengovsg/FormSG/pull/513)
- feat: require non-empty domains if restrict domain is toggled on [`#507`](https://github.com/opengovsg/FormSG/pull/507)
- build: pin mongoose version to 5.10.0 [`#504`](https://github.com/opengovsg/FormSG/pull/504)
- fix(deps): bump mongoose from 5.10.0 to 5.10.9 [`#449`](https://github.com/opengovsg/FormSG/pull/449)
- chore(deps-dev): bump @typescript-eslint/parser from 4.0.1 to 4.5.0 [`#501`](https://github.com/opengovsg/FormSG/pull/501)
- fix(deps): bump selectize from 0.12.4 to 0.12.6 [`#500`](https://github.com/opengovsg/FormSG/pull/500)
- build: merge Release 4.41.0 into develop [`#497`](https://github.com/opengovsg/FormSG/pull/497)
- fix(deps): bump angular-sanitize from 1.8.0 to 1.8.1 [`#494`](https://github.com/opengovsg/FormSG/pull/494)
- docs(readme): acknowledge TellForm, others [`#495`](https://github.com/opengovsg/FormSG/pull/495)
- chore(deps-dev): bump ts-jest from 26.3.0 to 26.4.1 [`#496`](https://github.com/opengovsg/FormSG/pull/496)
- chore: bump version to v4.42.0 [`c7edb6e`](https://github.com/opengovsg/FormSG/commit/c7edb6e8ad678d845eb1bce6020a0046b2cb6dc7)
- build: revert "fix(deps): bump mongoose from 5.10.0 to 5.10.9" [`a6ac8ef`](https://github.com/opengovsg/FormSG/commit/a6ac8ef67dbdaefbab0a1fecc1173fc4f6a70399)
- fix: use mobile view for submission search / filter elements up till xl [`058ab66`](https://github.com/opengovsg/FormSG/commit/058ab6624431e88da6253b481246e44fbb920be4)

#### [v4.41.0](https://github.com/opengovsg/FormSG/compare/v4.40.0...v4.41.0)

> 20 October 2020

- feat: allow form transfer for email mode forms [`#488`](https://github.com/opengovsg/FormSG/pull/488)
- chore(deps-dev): bump husky from 4.2.5 to 4.3.0 [`#480`](https://github.com/opengovsg/FormSG/pull/480)
- refactor: use celebrate error handler [`#458`](https://github.com/opengovsg/FormSG/pull/458)
- fix: add additional startsWith('@') check when validating domain [`#487`](https://github.com/opengovsg/FormSG/pull/487)
- style: increase min-width of .response-stats [`#490`](https://github.com/opengovsg/FormSG/pull/490)
- chore: increase node memory limit to 2GB [`#482`](https://github.com/opengovsg/FormSG/pull/482)
- chore(examples-search): log failures from database [`#467`](https://github.com/opengovsg/FormSG/pull/467)
- fix(deps): bump bson-ext from 2.0.3 to 2.0.5 [`#478`](https://github.com/opengovsg/FormSG/pull/478)
- feat: add billing module to handle /billing endpoints [`#398`](https://github.com/opengovsg/FormSG/pull/398)
- fix: show decrypt progress modal after 3 seconds [`#476`](https://github.com/opengovsg/FormSG/pull/476)
- feat: return HTTP 200 OK for Bounce collection VersionError [`#472`](https://github.com/opengovsg/FormSG/pull/472)
- fix: upgrade myinfo-gov-client to v2.0.0 [`#461`](https://github.com/opengovsg/FormSG/pull/461)
- feat: validate that webhook does not point back to app [`#475`](https://github.com/opengovsg/FormSG/pull/475)
- chore(deps-dev): bump jest from 26.4.2 to 26.5.3 [`#474`](https://github.com/opengovsg/FormSG/pull/474)
- chore(deps-dev): bump supertest from 3.4.2 to 5.0.0 [`#473`](https://github.com/opengovsg/FormSG/pull/473)
- chore(deps-dev): bump jasmine-spec-reporter from 5.0.2 to 6.0.0 [`#469`](https://github.com/opengovsg/FormSG/pull/469)
- refactor: convert remaining res.send to res.json [`#455`](https://github.com/opengovsg/FormSG/pull/455)
- fix(deps): bump angular-messages from 1.8.0 to 1.8.1 [`#468`](https://github.com/opengovsg/FormSG/pull/468)
- fix(deps): bump validator from 13.1.1 to 13.1.17 [`#463`](https://github.com/opengovsg/FormSG/pull/463)
- fix(deps): bump angular-resource from 1.8.0 to 1.8.1 [`#464`](https://github.com/opengovsg/FormSG/pull/464)
- chore: merge release v4.40.0 back into develop [`#462`](https://github.com/opengovsg/FormSG/pull/462)
- chore: bump version to 4.41.0 [`21a01d7`](https://github.com/opengovsg/FormSG/commit/21a01d71d90aed613f05df7a598b5673baec08f5)

#### [v4.40.0](https://github.com/opengovsg/FormSG/compare/v4.39.0...v4.40.0)

> 13 October 2020

- fix: prevent undefined split errors when vm.user does not exist [`#454`](https://github.com/opengovsg/FormSG/pull/454)
- chore(deps-dev): bump mongodb-memory-server-core from 6.7.5 to 6.9.2 [`#450`](https://github.com/opengovsg/FormSG/pull/450)
- chore: update threshold to 25 [`#457`](https://github.com/opengovsg/FormSG/pull/457)
- chore: clean up dependencies [`#448`](https://github.com/opengovsg/FormSG/pull/448)
- chore: extend namespace globally for request properties and log info utility function [`#429`](https://github.com/opengovsg/FormSG/pull/429)
- feat: using `neverthrow` to explicitly handle errors in UserController [`#371`](https://github.com/opengovsg/FormSG/pull/371)
- chore: ui/copy changes [`#446`](https://github.com/opengovsg/FormSG/pull/446)
- fix(deps): bump @sentry/integrations from 5.24.2 to 5.25.0 [`#442`](https://github.com/opengovsg/FormSG/pull/442)
- fix(deps): bump aws-sdk from 2.763.0 to 2.770.0 [`#443`](https://github.com/opengovsg/FormSG/pull/443)
- refactor(field-validators): introduce scaffolding & reference implementations for section, short text & long text fields [`#409`](https://github.com/opengovsg/FormSG/pull/409)
- chore(deps-dev): bump @types/jest from 26.0.9 to 26.0.14 [`#444`](https://github.com/opengovsg/FormSG/pull/444)
- chore(deps-dev): bump sinon from 9.0.3 to 9.2.0 [`#441`](https://github.com/opengovsg/FormSG/pull/441)
- chore(deps-dev): bump eslint-config-prettier from 6.11.0 to 6.12.0 [`#435`](https://github.com/opengovsg/FormSG/pull/435)
- chore: add lint error for unused variables [`#437`](https://github.com/opengovsg/FormSG/pull/437)
- fix(deps-dev): run npm audit fix [`#428`](https://github.com/opengovsg/FormSG/pull/428)
- refactor(mail): group files into service [`#432`](https://github.com/opengovsg/FormSG/pull/432)
- chore: merge v4.39.0 back into develop [`#438`](https://github.com/opengovsg/FormSG/pull/438)
- chore: bump version to v4.40.0 [`bed0471`](https://github.com/opengovsg/FormSG/commit/bed047116595307c52e05b4f2da354203484bdae)

#### [v4.39.0](https://github.com/opengovsg/FormSG/compare/v4.38.1...v4.39.0)

> 8 October 2020

- fix: early return when validating empty email string [`#433`](https://github.com/opengovsg/FormSG/pull/433)
- fix(deps): bump angular-cookies from 1.8.0 to 1.8.1 [`#419`](https://github.com/opengovsg/FormSG/pull/419)
- * /billing [`#426`](https://github.com/opengovsg/FormSG/pull/426)
- chore: merge release v4.38.1 into develop [`#430`](https://github.com/opengovsg/FormSG/pull/430)
- feat: soft-launch rate-limiting of API endpoints [`#389`](https://github.com/opengovsg/FormSG/pull/389)
- refactor: use res.json or sendStatus for objects or empty body [`#424`](https://github.com/opengovsg/FormSG/pull/424)
- refactor: migrate CaptchaFactory to Typescript [`#397`](https://github.com/opengovsg/FormSG/pull/397)
- chore(deps-dev): remove eslint-plugin-html [`#402`](https://github.com/opengovsg/FormSG/pull/402)
- chore: use comments for PR template guiding questions [`#420`](https://github.com/opengovsg/FormSG/pull/420)
- feat: add analytics module to handle /analytics endpoints [`#403`](https://github.com/opengovsg/FormSG/pull/403)
- chore(deps-dev): bump axios-mock-adapter from 1.18.1 to 1.18.2 [`#411`](https://github.com/opengovsg/FormSG/pull/411)
- test: update tests [`2aa9e24`](https://github.com/opengovsg/FormSG/commit/2aa9e24811ceeeb837e60d434b852fcf84a458f2)
- chore: bump version to v4.39.0 [`d7269d5`](https://github.com/opengovsg/FormSG/commit/d7269d5b6a45d82a5a229a0c14024efa9fa4d5ce)
- refactor: use res.json for GET /user [`f780194`](https://github.com/opengovsg/FormSG/commit/f7801944df28cf5043c2494c57db01197430074b)

#### [v4.38.1](https://github.com/opengovsg/FormSG/compare/v4.38.0...v4.38.1)

> 8 October 2020

- chore: key cleanup [`#326`](https://github.com/opengovsg/FormSG/pull/326)
- chore: bump version to 4.38.1 [`118257c`](https://github.com/opengovsg/FormSG/commit/118257c5828fefcf101efa1eca032fa021571edc)

#### [v4.38.0](https://github.com/opengovsg/FormSG/compare/v4.37.1...v4.38.0)

> 8 October 2020

- feat: add trace to logs [`#405`](https://github.com/opengovsg/FormSG/pull/405)
- chore: add lint rule to prevent floating promises [`#404`](https://github.com/opengovsg/FormSG/pull/404)
- refactor: migrate SmsFactory to Typescript [`#387`](https://github.com/opengovsg/FormSG/pull/387)
- fix: transfer form toastr [`#379`](https://github.com/opengovsg/FormSG/pull/379)
- fix(deps): bump @sentry/browser from 5.22.3 to 5.24.2 [`#407`](https://github.com/opengovsg/FormSG/pull/407)
- fix: only show exclamation in navbar if sms feature is enabled [`#383`](https://github.com/opengovsg/FormSG/pull/383)
- fix(deps): bump nodemailer from 6.4.11 to 6.4.12 [`#399`](https://github.com/opengovsg/FormSG/pull/399)
- fix(deps): bump multiparty from 4.2.1 to 4.2.2 [`#406`](https://github.com/opengovsg/FormSG/pull/406)
- chore(deps-dev): bump eslint from 7.9.0 to 7.10.0 [`#401`](https://github.com/opengovsg/FormSG/pull/401)
- refactor: use validator's isEmail for validating email domains [`#386`](https://github.com/opengovsg/FormSG/pull/386)
- style: fix squished styling when user emails are too long [`#382`](https://github.com/opengovsg/FormSG/pull/382)
- fix(deps): bump aws-sdk from 2.734.0 to 2.763.0 [`#393`](https://github.com/opengovsg/FormSG/pull/393)
- chore(deps-dev): bump @types/express from 4.17.6 to 4.17.8 [`#392`](https://github.com/opengovsg/FormSG/pull/392)
- fix(deps): bump helmet from 4.1.0 to 4.1.1 [`#390`](https://github.com/opengovsg/FormSG/pull/390)
- chore: merge Release v4.37.1 back into develop [`#391`](https://github.com/opengovsg/FormSG/pull/391)
- fix: invalid key reference in retrieving form submissions [`#385`](https://github.com/opengovsg/FormSG/pull/385)
- chore: merge release v4.37.0 back into develop [`#384`](https://github.com/opengovsg/FormSG/pull/384)
- chore(deps-dev): bump @types/uuid from 8.0.0 to 8.3.0 [`#375`](https://github.com/opengovsg/FormSG/pull/375)
- fix(deps): bump twilio from 3.46.0 to 3.49.3 [`#367`](https://github.com/opengovsg/FormSG/pull/367)
- chore(deps-dev): bump @types/node from 14.0.13 to 14.11.2 [`#374`](https://github.com/opengovsg/FormSG/pull/374)
- chore: bump version to v4.38.0 [`e940ef9`](https://github.com/opengovsg/FormSG/commit/e940ef9f666a74b26944d3111ebccb95babffdd8)

#### [v4.37.1](https://github.com/opengovsg/FormSG/compare/v4.37.0...v4.37.1)

> 30 September 2020

- chore: bump version to v4.37.1 [`ac6389d`](https://github.com/opengovsg/FormSG/commit/ac6389dfcc790a6dbccb0f22d505f8daa1100cbe)
- fix: correct form header padding when no banner is available [`421a117`](https://github.com/opengovsg/FormSG/commit/421a117b096d7053bb93e39091a528a9707bb105)

#### [v4.37.0](https://github.com/opengovsg/FormSG/compare/v4.36.0...v4.37.0)

> 29 September 2020

- feat: add `lastAccessed` key to track user login [`#364`](https://github.com/opengovsg/FormSG/pull/364)
- feat: move notification banner back to top and add banner type capabilities [`#359`](https://github.com/opengovsg/FormSG/pull/359)
- feat: filter storage mode responses by submission id [`#362`](https://github.com/opengovsg/FormSG/pull/362)
- feat: implement email domain validation with unit tests [`#143`](https://github.com/opengovsg/FormSG/pull/143)
- fix(deps): upgrade node, alpine and chromium [`#363`](https://github.com/opengovsg/FormSG/pull/363)
- fix(deps): bump @sentry/integrations from 5.22.3 to 5.24.2 [`#373`](https://github.com/opengovsg/FormSG/pull/373)
- chore(deps-dev): bump auto-changelog from 2.2.0 to 2.2.1 [`#365`](https://github.com/opengovsg/FormSG/pull/365)
- chore(deps-dev): bump @types/validator from 13.0.0 to 13.1.0 [`#366`](https://github.com/opengovsg/FormSG/pull/366)
- refactor: make bounceType required [`#360`](https://github.com/opengovsg/FormSG/pull/360)
- chore(deps-dev): bump prettier from 2.1.1 to 2.1.2 [`#356`](https://github.com/opengovsg/FormSG/pull/356)
- fix(deps): bump http-status-codes from 2.1.2 to 2.1.4 [`#354`](https://github.com/opengovsg/FormSG/pull/354)
- chore: bump version to v4.37.0 [`8b7b88e`](https://github.com/opengovsg/FormSG/commit/8b7b88ee3fd1eb11caffbdfee24d8ac8747417ed)
- build: Merge pull request #361 from opengovsg/release-4.36.0 [`6147599`](https://github.com/opengovsg/FormSG/commit/614759992cedcc1295cd9f7e898bce2f42297e33)

#### [v4.36.0](https://github.com/opengovsg/FormSG/compare/v4.34.0...v4.36.0)

> 22 September 2020

- fix: revert feat: filter storage mode responses by submission id (#174) [`#358`](https://github.com/opengovsg/FormSG/pull/358)
- fix: specify betaFlags key correctly [`#352`](https://github.com/opengovsg/FormSG/pull/352)
- chore: add awscli back to toolchain [`#349`](https://github.com/opengovsg/FormSG/pull/349)
- chore: update spcp-auth-client library [`#346`](https://github.com/opengovsg/FormSG/pull/346)
- feat: automate critical bounce handling [`#318`](https://github.com/opengovsg/FormSG/pull/318)
- feat: form ownership transfer feature [`#111`](https://github.com/opengovsg/FormSG/pull/111)
- feat: Using `neverthrow` to explicitly handle errors in AuthController [`#332`](https://github.com/opengovsg/FormSG/pull/332)
- fix(deps): bump csv-string from 3.2.0 to 4.0.1 [`#344`](https://github.com/opengovsg/FormSG/pull/344)
- fix(deps): bump csv-parse from 4.10.1 to 4.12.0 [`#340`](https://github.com/opengovsg/FormSG/pull/340)
- feat: Filter Storage Mode Responses by Submission Id [`#174`](https://github.com/opengovsg/FormSG/pull/174)
- chore(deps-dev): bump eslint-plugin-jest from 24.0.0 to 24.0.2 [`#341`](https://github.com/opengovsg/FormSG/pull/341)
- fix(deps): uninstall node-jose [`#339`](https://github.com/opengovsg/FormSG/pull/339)
- fix(deps): bump celebrate from 12.2.0 to 13.0.3 [`#338`](https://github.com/opengovsg/FormSG/pull/338)
- chore(deps-dev): bump eslint from 7.8.1 to 7.9.0 [`#331`](https://github.com/opengovsg/FormSG/pull/331)
- chore(deps-dev): bump eslint-plugin-import from 2.21.2 to 2.22.0 [`#330`](https://github.com/opengovsg/FormSG/pull/330)
- chore(deps-dev): bump ts-node from 8.10.2 to 9.0.0 [`#329`](https://github.com/opengovsg/FormSG/pull/329)
- chore(deps-dev): bump lint-staged from 10.2.11 to 10.4.0 [`#328`](https://github.com/opengovsg/FormSG/pull/328)
- chore: update travis.yml and pin localstack in docker-compose [`#337`](https://github.com/opengovsg/FormSG/pull/337)
- chore: [develop] release 4.35.1 hotfix [`#334`](https://github.com/opengovsg/FormSG/pull/334)
- fix: set nodeEnv to assigned variable if in dev environment [`#335`](https://github.com/opengovsg/FormSG/pull/335)
- test: remove storage mode attachment tests [`#336`](https://github.com/opengovsg/FormSG/pull/336)
- fix(deps): uninstall async [`#309`](https://github.com/opengovsg/FormSG/pull/309)
- fix(deps): bump winston from 3.2.1 to 3.3.3 [`#278`](https://github.com/opengovsg/FormSG/pull/278)
- fix(deps): bump whatwg-fetch from 3.0.0 to 3.4.1 [`#300`](https://github.com/opengovsg/FormSG/pull/300)
- chore(deps-dev): bump concurrently from 3.6.1 to 5.3.0 [`#308`](https://github.com/opengovsg/FormSG/pull/308)
- fix(deps): bump helmet from 3.23.1 to 4.1.0 [`#233`](https://github.com/opengovsg/FormSG/pull/233)
- refactor: remove unused key [`#325`](https://github.com/opengovsg/FormSG/pull/325)
- fix(dev): fix hot reloading and Localstack port [`#324`](https://github.com/opengovsg/FormSG/pull/324)
- fix(deps): fix npm audit issues [`#322`](https://github.com/opengovsg/FormSG/pull/322)
- build: [develop] Release 4.35.0 [`#323`](https://github.com/opengovsg/FormSG/pull/323)
- feat: update copy for email fields, intranet, privacy [`#321`](https://github.com/opengovsg/FormSG/pull/321)
- refactor: turn on strict mode in Typescript configuration [`#262`](https://github.com/opengovsg/FormSG/pull/262)
- fix: allow inline styles from angular-sanitize [`#316`](https://github.com/opengovsg/FormSG/pull/316)
- feat(changelog): autogenerate CHANGELOG.md from conventional commits [`#306`](https://github.com/opengovsg/FormSG/pull/306)
- chore: reduce number of e2e tests and other fixes [`#305`](https://github.com/opengovsg/FormSG/pull/305)
- feat: merge release 4.34.1 into develop [`#312`](https://github.com/opengovsg/FormSG/pull/312)
- feat: log all critical bounces [`#288`](https://github.com/opengovsg/FormSG/pull/288)
- refactor(proxy): do not override X-Forwarded-Proto headers [`#304`](https://github.com/opengovsg/FormSG/pull/304)
- fix(deps): bump angular-translate-loader-partial from 2.18.2 to 2.18.3 [`#298`](https://github.com/opengovsg/FormSG/pull/298)
- chore(deps-dev): bump eslint-plugin-jest from 23.20.0 to 24.0.0 [`#299`](https://github.com/opengovsg/FormSG/pull/299)
- fix(deps): bump ejs from 2.7.4 to 3.1.5 [`#282`](https://github.com/opengovsg/FormSG/pull/282)
- chore: document env vars needed for EFS [`#303`](https://github.com/opengovsg/FormSG/pull/303)
- Greater clarity for available features, project roadmap and deployment instructions; disable E2E tests [`#301`](https://github.com/opengovsg/FormSG/pull/301)
- chore: bump version to 4.36.0 [`f5c0e1d`](https://github.com/opengovsg/FormSG/commit/f5c0e1d788bdb562bf8da15c471a9b2167fd80cb)
- chore: bump version to v4.35.1 [`2ea5bae`](https://github.com/opengovsg/FormSG/commit/2ea5bae974a4dbfd9080408df3b177839d05b3c4)
- build: bump version to v4.35.0 [`fc7f9c9`](https://github.com/opengovsg/FormSG/commit/fc7f9c92a5bcf65728bf0436e732f561b016be37)

#### [v4.34.0](https://github.com/opengovsg/FormSG/compare/v4.33.0...v4.34.0)

> 8 September 2020

- refactor: migrate /auth endpoint handling to Typescript, Domain Driven Design [`#215`](https://github.com/opengovsg/FormSG/pull/215)
- chore(deps-dev): bump stylelint-config-prettier from 8.0.1 to 8.0.2 [`#280`](https://github.com/opengovsg/FormSG/pull/280)
- fix: upgrade mongoose from 5.9.19 to 5.10.0 [`#289`](https://github.com/opengovsg/FormSG/pull/289)
- revert: reintroduce convict  [`#287`](https://github.com/opengovsg/FormSG/pull/287)
- revert(convict): "refactor: use convict for configuration (#190)" [`#285`](https://github.com/opengovsg/FormSG/pull/285)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin and @typescript-eslint/parser [`#246`](https://github.com/opengovsg/FormSG/pull/246)
- feat: verified sms modal [`#274`](https://github.com/opengovsg/FormSG/pull/274)
- feat: add try-catch block to custom logger for js files [`#267`](https://github.com/opengovsg/FormSG/pull/267)
- fix: fix invocations of logger that does not adhere to expected shape [`#273`](https://github.com/opengovsg/FormSG/pull/273)
- chore(deps-dev): bump @babel/core from 7.10.2 to 7.11.5 [`#270`](https://github.com/opengovsg/FormSG/pull/270)
- feat: upgrade localstack version [`#275`](https://github.com/opengovsg/FormSG/pull/275)
- chore(deps-dev): bump testcafe from 1.8.6 to 1.9.1 [`#271`](https://github.com/opengovsg/FormSG/pull/271)
- chore(deps-dev): bump @babel/preset-env from 7.11.0 to 7.11.5 [`#268`](https://github.com/opengovsg/FormSG/pull/268)
- refactor: use convict for configuration [`#190`](https://github.com/opengovsg/FormSG/pull/190)
- fix: revert changes to configureAws [`#266`](https://github.com/opengovsg/FormSG/pull/266)
- refactor: remove redundant feature factory [`#261`](https://github.com/opengovsg/FormSG/pull/261)
- chore: remove form_field.isFutureOnly key [`#235`](https://github.com/opengovsg/FormSG/pull/235)
- refactor: remove unused Nodemailer env vars [`#253`](https://github.com/opengovsg/FormSG/pull/253)
- feat: upgrade Sentry SDK [`#254`](https://github.com/opengovsg/FormSG/pull/254)
- fix(deps): bump lodash from 4.17.19 to 4.17.20 [`#259`](https://github.com/opengovsg/FormSG/pull/259)
- chore(deps-dev): bump eslint from 7.7.0 to 7.8.1 [`#258`](https://github.com/opengovsg/FormSG/pull/258)
- chore(deps-dev): bump jest from 26.2.2 to 26.4.2 [`#257`](https://github.com/opengovsg/FormSG/pull/257)
- refactor: typify webhook and migrate from middleware pattern [`#251`](https://github.com/opengovsg/FormSG/pull/251)
- fix(dev): fix Localstack yet again [`#252`](https://github.com/opengovsg/FormSG/pull/252)
- chore(deps-dev): bump prettier from 2.0.5 to 2.1.1 [`#249`](https://github.com/opengovsg/FormSG/pull/249)
- fix: prevent discriminated models from being created before their base model [`#244`](https://github.com/opengovsg/FormSG/pull/244)
- fix(deps): remove ajv as dependency [`#248`](https://github.com/opengovsg/FormSG/pull/248)
- chore(deps-dev): bump @typescript-eslint/parser from 3.3.0 to 3.10.1 [`#247`](https://github.com/opengovsg/FormSG/pull/247)
- feat: merge Release 4.33.0 into develop [`#245`](https://github.com/opengovsg/FormSG/pull/245)
- Bump version [`830211a`](https://github.com/opengovsg/FormSG/commit/830211a541ff55ccd2fa1c74dc2ec4bfc29839ef)

#### [v4.33.0](https://github.com/opengovsg/FormSG/compare/v4.32.1...v4.33.0)

> 1 September 2020

- fix: use original questionCount [`#242`](https://github.com/opengovsg/FormSG/pull/242)
- fix: correct left margin in acknowledgment error when activating storage mode form [`#240`](https://github.com/opengovsg/FormSG/pull/240)
- feat: log more info about critical bounces [`#237`](https://github.com/opengovsg/FormSG/pull/237)
- fix: remove filetype from permission levels imports [`#236`](https://github.com/opengovsg/FormSG/pull/236)
- fix(deps): bump http-status-codes from 1.4.0 to 2.1.2 [`#229`](https://github.com/opengovsg/FormSG/pull/229)
- refactor: use express router for modules [`#204`](https://github.com/opengovsg/FormSG/pull/204)
- chore(deps-dev): bump @types/helmet from 0.0.47 to 0.0.48 [`#232`](https://github.com/opengovsg/FormSG/pull/232)
- refactor(utils/attachment): typescriptify [`#166`](https://github.com/opengovsg/FormSG/pull/166)
- fix(deps): bump validator from 11.1.0 to 13.1.1 [`#209`](https://github.com/opengovsg/FormSG/pull/209)
- refactor: typify utils [`#171`](https://github.com/opengovsg/FormSG/pull/171)
- feat: mailto option after form activation [`#213`](https://github.com/opengovsg/FormSG/pull/213)
- fix(deps): bump axios from 0.19.2 to 0.20.0 [`#218`](https://github.com/opengovsg/FormSG/pull/218)
- chore(deps-dev): bump @types/mongoose from 5.7.25 to 5.7.36 [`#230`](https://github.com/opengovsg/FormSG/pull/230)
- feat: Bulk download of storage mode attachments in a zip file [`#141`](https://github.com/opengovsg/FormSG/pull/141)
- feat: merge release v4.32.1 back into develop branch [`#226`](https://github.com/opengovsg/FormSG/pull/226)
- fix(deps): bump opossum from 5.0.0 to 5.0.1 [`#221`](https://github.com/opengovsg/FormSG/pull/221)
- chore(deps-dev): bump eslint from 6.8.0 to 7.7.0 [`#220`](https://github.com/opengovsg/FormSG/pull/220)
- feat: standardize logger format and output [`#211`](https://github.com/opengovsg/FormSG/pull/211)
- fix: fix linting not working on frontend code [`#217`](https://github.com/opengovsg/FormSG/pull/217)
- fix: pass missing $state param into EditContactNumberModalController [`#216`](https://github.com/opengovsg/FormSG/pull/216)
- feat: add Emergency Contact feature frontend [`#142`](https://github.com/opengovsg/FormSG/pull/142)
- refactor:  convert webhook service to Typescript [`#83`](https://github.com/opengovsg/FormSG/pull/83)
- chore(deps-dev): bump sinon from 6.3.5 to 9.0.3 [`#207`](https://github.com/opengovsg/FormSG/pull/207)
- feat: Share form secret keys across browser tabs using BroadcastChannel [`#203`](https://github.com/opengovsg/FormSG/pull/203)
- chore: merge Release v4.32.0 into develop branch [`#205`](https://github.com/opengovsg/FormSG/pull/205)
- Introduce minimum test coverage thresholds, coveralls.io for threshold reporting and repo badge [`#185`](https://github.com/opengovsg/FormSG/pull/185)
- feat: MailService#sendNodeMail invocations to retry on 4xx errors(#227) [`61d5103`](https://github.com/opengovsg/FormSG/commit/61d510312affdea6e971147dd547a6f5449b270b)
- build: bump version to 4.33.0 [`6c0951e`](https://github.com/opengovsg/FormSG/commit/6c0951e877e498751c94a539ce93b03eb0ff9d53)

#### [v4.32.1](https://github.com/opengovsg/FormSG/compare/v4.32.0...v4.32.1)

> 27 August 2020

- chore: bump version to v4.32.1 [`0bf07cf`](https://github.com/opengovsg/FormSG/commit/0bf07cfc9b804a2e602a096032065d73805acfea)
- fix: split mail by semicolon in addition to comma when validating [`824380e`](https://github.com/opengovsg/FormSG/commit/824380ef2a015674b5931cc3f9516036eb80a917)

#### [v4.32.0](https://github.com/opengovsg/FormSG/compare/v4.30.4...v4.32.0)

> 25 August 2020

- fix: shift userEmail retrieval to GA service [`#192`](https://github.com/opengovsg/FormSG/pull/192)
- chore(deps-dev): bump @opengovsg/mockpass from 2.2.0 to 2.4.6 [`#198`](https://github.com/opengovsg/FormSG/pull/198)
- feat: remove beta field validations [`#194`](https://github.com/opengovsg/FormSG/pull/194)
- fix(deps): bump uid-generator from 1.0.0 to 2.0.0 [`#187`](https://github.com/opengovsg/FormSG/pull/187)
- fix(deps): bump puppeteer-core from 4.0.0 to 5.2.1 [`#188`](https://github.com/opengovsg/FormSG/pull/188)
- chore(deps-dev): bump @typescript-eslint/eslint-plugin [`#197`](https://github.com/opengovsg/FormSG/pull/197)
- feat: add core ApplicationError for express app [`#195`](https://github.com/opengovsg/FormSG/pull/195)
- chore(deps-dev): bump typescript to 4.0.2 [`#196`](https://github.com/opengovsg/FormSG/pull/196)
- fix(deps): bump font-awesome from 4.6.1 to 4.7.0 [`#186`](https://github.com/opengovsg/FormSG/pull/186)
- feat: migrate `util/response` to new Submission module (service, utils, etc)  [`#176`](https://github.com/opengovsg/FormSG/pull/176)
- feat: log form ID in GA event labels [`#154`](https://github.com/opengovsg/FormSG/pull/154)
- refactor(verification): convert to module and typescriptify [`#172`](https://github.com/opengovsg/FormSG/pull/172)
- feat: support &`;'" in form title [`#156`](https://github.com/opengovsg/FormSG/pull/156)
- fix: run npm audit fix to resolve security issues with minimist dependency in the selectize package [`#181`](https://github.com/opengovsg/FormSG/pull/181)
- chore(deps-dev): bump jasmine from 3.5.0 to 3.6.1 [`#158`](https://github.com/opengovsg/FormSG/pull/158)
- chore(deps-dev): bump env-cmd from 9.0.3 to 10.1.0 [`#133`](https://github.com/opengovsg/FormSG/pull/133)
- feat: mailto link for secret key [`#150`](https://github.com/opengovsg/FormSG/pull/150)
- fix: enable forceDelivery on twilio message sending [`#178`](https://github.com/opengovsg/FormSG/pull/178)
- feat: increase breaker window time and add minimum volume threshold [`#165`](https://github.com/opengovsg/FormSG/pull/165)
- refactor: migrate encryption util to typescript [`#167`](https://github.com/opengovsg/FormSG/pull/167)
- refactor: delete render promise util [`#168`](https://github.com/opengovsg/FormSG/pull/168)
- refactor: convert date util to typescript [`#161`](https://github.com/opengovsg/FormSG/pull/161)
- feat: create bounce collection and alarms [`#131`](https://github.com/opengovsg/FormSG/pull/131)
- [develop] Release v4.31.0 [`#155`](https://github.com/opengovsg/FormSG/pull/155)
- refactor: convert MailService to a class based Typescript implementation [`#76`](https://github.com/opengovsg/FormSG/pull/76)
- fix(deps): bump aws-sdk from 2.699.0 to 2.734.0 [`#146`](https://github.com/opengovsg/FormSG/pull/146)
- fix(deps): bump node-cache from 5.1.1 to 5.1.2 [`#145`](https://github.com/opengovsg/FormSG/pull/145)
- feat: include user ip address when sending otp [`#147`](https://github.com/opengovsg/FormSG/pull/147)
- chore(deps-dev): bump htmlhint from 0.11.0 to 0.14.1 [`#116`](https://github.com/opengovsg/FormSG/pull/116)
- fix(deps): bump angular-* dependency packages from 1.7.9 to 1.8.0 [`#108`](https://github.com/opengovsg/FormSG/pull/108)
- feat: log IP, submissionId and formId together [`#130`](https://github.com/opengovsg/FormSG/pull/130)
- fix(deps): bump crypto-js from 3.3.0 to 4.0.0 [`#110`](https://github.com/opengovsg/FormSG/pull/110)
- [develop] Release 4.30.4 [`#138`](https://github.com/opengovsg/FormSG/pull/138)
- fix(deps): bump express-winston from 4.0.3 to 4.0.5 [`#109`](https://github.com/opengovsg/FormSG/pull/109)
- chore: add --watch flag back to build-frontend-dev script [`#128`](https://github.com/opengovsg/FormSG/pull/128)
- docs: create trouble shooting guide [`#119`](https://github.com/opengovsg/FormSG/pull/119)
- chore: Merge release 4.30.3 into develop [`#127`](https://github.com/opengovsg/FormSG/pull/127)
- fix(deps): bump bcrypt from 3.0.8 to 5.0.0 [`#88`](https://github.com/opengovsg/FormSG/pull/88)
- fix(deps): bump nodemailer from 6.4.10 to 6.4.11 [`#117`](https://github.com/opengovsg/FormSG/pull/117)
- tests: fix flakiness and migrate remaining mongoose model tests to Typescript [`#122`](https://github.com/opengovsg/FormSG/pull/122)
- chore: bump version to v4.32.0 [`aa34114`](https://github.com/opengovsg/FormSG/commit/aa341141d47a806ece786fcccbe0faef0945ccfc)

#### [v4.30.4](https://github.com/opengovsg/FormSG/compare/v4.30.3...v4.30.4)

> 14 August 2020

- Revert "feat: Filter Storage Mode Responses by Submission Id (#71)" [`ffe4218`](https://github.com/opengovsg/FormSG/commit/ffe42187130d1d4147f22b37687992062af7d7c6)
- chore: bump version to 4.30.4 [`35d68de`](https://github.com/opengovsg/FormSG/commit/35d68debce62bd86f001724608bbc59bce483aa3)

#### [v4.30.3](https://github.com/opengovsg/FormSG/compare/v4.30.2...v4.30.3)

> 12 August 2020

- fix: Revert url loader [`#125`](https://github.com/opengovsg/FormSG/pull/125)
- feat: show error upon FileReader failure [`#121`](https://github.com/opengovsg/FormSG/pull/121)
- [develop] Release 4.30.2 [`#114`](https://github.com/opengovsg/FormSG/pull/114)
- refactor: remove unused mongoTimestamp plugin [`#120`](https://github.com/opengovsg/FormSG/pull/120)
- docs: updating contributing, readme, license for open source [`#86`](https://github.com/opengovsg/FormSG/pull/86)
- chore: setup jest for use with Typescript tests [`#106`](https://github.com/opengovsg/FormSG/pull/106)
- fix: fix myInfoError typo [`#115`](https://github.com/opengovsg/FormSG/pull/115)
- docs(readme): point build status image to new repo [`#112`](https://github.com/opengovsg/FormSG/pull/112)
- feat: add getQuestion instance method to form field schema [`#103`](https://github.com/opengovsg/FormSG/pull/103)
- chore(deps-dev): bump webpack-cli from 3.3.11 to 3.3.12 [`#105`](https://github.com/opengovsg/FormSG/pull/105)
- feat: Filter Storage Mode Responses by Submission Id [`#71`](https://github.com/opengovsg/FormSG/pull/71)
- fix(deps): bump angular-cookies from 1.7.9 to 1.8.0 [`#104`](https://github.com/opengovsg/FormSG/pull/104)
- chore(deps-dev): bump angular from 1.7.9 to 1.8.0 [`#10`](https://github.com/opengovsg/FormSG/pull/10)
- docs: updated docs for open source [`#95`](https://github.com/opengovsg/FormSG/pull/95)
- test: add tests for verification model [`#99`](https://github.com/opengovsg/FormSG/pull/99)
- chore(deps-dev): bump url-loader from 1.1.2 to 4.1.0 [`#90`](https://github.com/opengovsg/FormSG/pull/90)
- refactor: migrate `utils/request` to Typescript [`#98`](https://github.com/opengovsg/FormSG/pull/98)
- fix: phone validation now only accepts 8 digit #s starting with 8 or 9 [`#101`](https://github.com/opengovsg/FormSG/pull/101)
- [develop] Release 4.30.1 [`#80`](https://github.com/opengovsg/FormSG/pull/80)
- [develop] Release 4.30.0 [`#79`](https://github.com/opengovsg/FormSG/pull/79)
- fix(deps): bump uuid from 8.2.0 to 8.3.0 [`#96`](https://github.com/opengovsg/FormSG/pull/96)
- chore(deps-dev): bump jasmine-spec-reporter from 4.2.1 to 5.0.2 [`#89`](https://github.com/opengovsg/FormSG/pull/89)
- chore(deps-dev): bump @babel/preset-env from 7.10.2 to 7.11.0 [`#87`](https://github.com/opengovsg/FormSG/pull/87)
- fix(deps): bump lodash from 4.17.15 to 4.17.19 [`#91`](https://github.com/opengovsg/FormSG/pull/91)
- refactor(logic): typescriptify [`#81`](https://github.com/opengovsg/FormSG/pull/81)
- fix: update dependabot config to use v2 syntax [`#85`](https://github.com/opengovsg/FormSG/pull/85)
- chore: add dependabot.yml [`#82`](https://github.com/opengovsg/FormSG/pull/82)
- feat: remove allowSms beta flag [`#73`](https://github.com/opengovsg/FormSG/pull/73)
- feat(FormSchema): Document new indexes for form dashboard [`#77`](https://github.com/opengovsg/FormSG/pull/77)
- refactor: add _id to all model interfaces [`#75`](https://github.com/opengovsg/FormSG/pull/75)
- Bump version to 4.30.3 [`4e97a48`](https://github.com/opengovsg/FormSG/commit/4e97a48e52eefa621b1ef84f1d991d90e96a57b4)

#### [v4.30.2](https://github.com/opengovsg/FormSG/compare/v4.30.1...v4.30.2)

> 5 August 2020

- fix: get env vars directly, not from config [`5397c06`](https://github.com/opengovsg/FormSG/commit/5397c06107f52d7d3d5032ce6507daeb9d0604cf)
- fix: add trailing / only for attachments [`1b9d1c0`](https://github.com/opengovsg/FormSG/commit/1b9d1c045c4f250533452f8a0448b37ebd6346f7)
- chore: bump version to 4.30.2 [`f623c1a`](https://github.com/opengovsg/FormSG/commit/f623c1abb8bd85dd06d36994c783ed0409cd8a5d)

#### v4.30.1

> 4 August 2020

- fix: change enum to uppercase [`#72`](https://github.com/opengovsg/FormSG/pull/72)
- fix: activation modal width change when activation succeeds [`#69`](https://github.com/opengovsg/FormSG/pull/69)
- Extend e2e [`#65`](https://github.com/opengovsg/FormSG/pull/65)
- chore: update documentation for banner environment variables [`#3`](https://github.com/opengovsg/FormSG/pull/3)
- fix: add fake aws credentials [`#64`](https://github.com/opengovsg/FormSG/pull/64)
- Initial commit [`203e62d`](https://github.com/opengovsg/FormSG/commit/203e62dfc346cef9fb893c7b84c481b762216dea)
- chore: bump version to 4.30.1 [`9ea64ac`](https://github.com/opengovsg/FormSG/commit/9ea64ac0c19df843839357223abda0d449603704)
- chore: bump version to 4.30.0 [`bf0cca8`](https://github.com/opengovsg/FormSG/commit/bf0cca862f9c25b0984986aae295b42938c81884)
