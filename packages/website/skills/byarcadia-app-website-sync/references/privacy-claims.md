# A claim about privacy

A **privacy claim** is any sentence, on any page, about what stays on the phone, what leaves it, or
what a report or a count holds. "Your notes stay on your iPhone" is one, and so is half a line in a
list. The app decides only what its own code adds. iOS and the SDKs send things of their own, so a
claim about the whole report promises more than the app can hold.

## Say what the app itself does

The app is the subject of the sentence, and the sentence covers what the app adds:

| the app can hold it                           | nobody can hold it                |
| --------------------------------------------- | --------------------------------- |
| The app adds no notes to an error report.     | No error report holds your notes. |
| error reports, to which the app adds no notes | error reports, without your notes |

iOS writes the message of a crash, and it can quote the name of a file. The Privacy Policy says so
beside the claim. Where the app or an SDK does put something personal into a report, such as a
screen's title that holds a name, the claim names it instead of denying it.

## Check it in the code that sends

A spec, a decision record or a comment says what the app means to send, and backs no privacy claim.
Read what sends:

- the app's own calls, and the wrapper they go through;
- the SDK at the version the app pins: its options, and the defaults the app leaves on;
- what leaves by itself: a native crash report with the trail recorded before it (screen titles,
  taps, web addresses), a session signal, an identifier the SDK makes for the installation or the
  device. The app's own filter, such as `beforeSend`, may never see a native crash: read whether it
  does.

Done when each thing that leaves has its `file:line`, an SDK's with the package and its version, and
the claim is true of all of them. What no code shows is left out of the claim.

## Name the version

A claim true only from a version on names that version: "From version 1.1, the app adds no titles."
The exception for the older version stands beside it for as long as phones run that version, past
release day. It goes only on the developer's word that none do.

[What waits](../SKILL.md#what-waits-for-release-day) decides when it goes live: the Privacy Policy
says both versions at once, and every other page takes the new claim on release day. Until then those
pages say only what holds for the released version too.

## Change it everywhere

One promise stands in several places, and a change to one is a search through all of them, in every
Locale:

- on the site, each row of [the places](places.md): the Privacy Policy, the Landing and its FAQ, the
  page descriptions, `llms.txt`, the Guides and `PRODUCT.md` among them;
- in the app, its privacy screen and its introduction;
- in App Store Connect, the description and the App Privacy answers.

The site's pull request corrects the first group. The other two are the developer's: list each text
that promises too much, with its file and the wording that holds. Done when every place has its
verdict: it holds, corrected, or listed for the developer.
