<div align="center">

# dsh-pod-brief

**DeepSeek Harness के लिए पॉडकास्ट शो-नोट्स पार्सर और चैप्टर कार्ड प्लगइन: मानक RSS, Apple Podcasts और Xiaoyuzhou शो-नोट्स को लोकल स्तर पर पार्स करता है, 150 MB ऑडियो सीमा व SHA-256 डी-डुप्लीकेशन लागू करता है, `dsh-avbrief` के लिए साइलेंस-अलाइन्ड चंक प्लान बनाता है और `[MM:SS]` चैप्टर कार्ड एक्सपोर्ट करता है।**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | **हिन्दी** | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-pod-brief` (Cordis पंक्ति ID `perrylink-pod-brief`) लंबे पॉडकास्ट के ट्रांसक्रिप्शन टाइमआउट और मैन्युअल टाइमलाइन प्रबंधन की समस्या को हल करता है। यह RSS XML, Apple Podcasts और Xiaoyuzhou शो-नोट्स को लोकल रूप से पार्स कर `dsh-avbrief` के लिए विभाजन योजना और `[MM:SS]` Markdown चैप्टर कार्ड तैयार करता है।

## त्वरित शुरुआत

1. अपने DSH वर्कस्पेस में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. पुष्टि करें कि प्रोफ़ाइल में `perrylink-pod-brief` माउंट है:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. इंस्टॉल के बाद पहला प्रॉम्प्ट आज़माएँ:

> इन पॉडकास्ट शो-नोट्स को पार्स करें, साइलेंस पॉइंट्स के साथ `dsh-avbrief` के लिए लगभग 10 मिनट के चंक की योजना बनाएँ और `[MM:SS]` टाइमस्टैम्प वाला Markdown चैप्टर कार्ड एक्सपोर्ट करें।

अनइंस्टॉल करने के लिए `dsh plugin --profile <name> remove dsh-pod-brief` चलाएँ।

## मुख्य क्षमताएँ

- **मल्टी-प्लेटफ़ॉर्म RSS और शो-नोट्स पार्सिंग**: शीर्षक, तिथि, अवधि, ऑडियो आकार और `[MM:SS]` / `[HH:MM:SS]` चैप्टर टाइमलाइन को आइडम्पोटेंट रूप से निकालता है।
- **ऑडियो आकार सीमा और SHA-256 डी-डुप्लीकेशन**: डिफ़ॉल्ट रूप से 150 MB (अधिकतम 500 MB) से बड़े ऑडियो को रोकता है और लोकल ऑडियो का SHA-256 हैश जांचता है।
- **साइलेंस-अलाइन्ड चंक प्लानिंग**: `pod_transcribe_chapters` विभाजन बिंदुओं को निकटतम साइलेंस पॉइंट पर संरेखित करता है।
- **`[MM:SS]` चैप्टर कार्ड एक्सपोर्ट**: `dsh-memento` या `dsh-read-inbox` के लिए संरचित Markdown कार्ड लिखता है।

## कमांड, टूल्स और UI

यह प्लगइन बिना अलग Web UI के 4 मुख्य टूल पंजीकृत करता है:

| टूल नाम | जोखिम | उद्देश्य |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1 (लोकल लेखन) | मानक RSS / Apple Podcasts / Xiaoyuzhou शो-नोट्स पार्स और सेव करता है |
| `pod_fetch_episodes` | R1 (वैकल्पिक मेटा लेखन) | सिंक किए गए एपिसोड खोजता है और लोकल ऑडियो आकार व SHA-256 जांचता है |
| `pod_transcribe_chapters` | R0 (केवल पठन) | `dsh-avbrief` के लिए साइलेंस-अलाइन्ड चंक प्लान और `[MM:SS]` चैप्टर तैयार करता है |
| `pod_export_cards` | R1 (लोकल लेखन) | `[MM:SS]` टाइमस्टैम्प के साथ Markdown चैप्टर कार्ड एक्सपोर्ट करता है |

## कॉन्फ़िगरेशन

किसी अतिरिक्त कॉन्फ़िगरेशन कुंजी की आवश्यकता नहीं है। `cordis.patch.yml` इसे स्वचालित रूप से माउंट करता है:

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## सुरक्षा सीमाएँ और संगतता

- **दोहरी गोपनीयता सीमा**: निष्पादन अलगाव `Plugin Local-Only` है (पार्सिंग, हैशिंग, चंक प्लानिंग और एक्सपोर्ट पूरी तरह लोकल हैं); एंड-टू-एंड डेटा सीमा `Egress: Unknown (Host-Managed)` है।
- **दायरा और सीमाएँ**: इसमें भारी ASR मॉडल शामिल नहीं है—ट्रांसक्रिप्शन `dsh-avbrief` द्वारा किया जाता है; डिफ़ॉल्ट ऑडियो सीमा 150 MB (अधिकतम 500 MB) है।
- **संगतता**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`; Node.js `^24.22.3 || >=26.13.1`; शून्य नेटिव निर्भरता।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के तहत जारी।
