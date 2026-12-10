import { useState } from "react";
import { Link } from "react-router-dom";
import "./policy.css";

const content = {
  th: {
    title: "การลบข้อมูลผู้ใช้งาน",
    subtitle: "SASI POS",
    updated: "วิธีส่งคำขอลบข้อมูล",
    intro:
      "คุณสามารถขอให้ลบบัญชี SASI POS และข้อมูลส่วนบุคคลที่เกี่ยวข้องกับบัญชีของคุณได้ โดยทำตามขั้นตอนด้านล่าง",
    sections: [
      {
        title: "วิธีส่งคำขอ",
        text: [
          "ส่งอีเมลจากที่อยู่ที่ใช้สมัครบัญชี SASI POS",
          "ระบุชื่อบัญชีหรือชื่อร้านค้า และแจ้งว่าต้องการขอลบบัญชีหรือข้อมูลใด",
          "หากคำขอเกี่ยวข้องกับการเชื่อมต่อ Facebook โปรดระบุเพจหรือบัญชีที่เชื่อมต่อด้วย"
        ]
      },
      {
        title: "หลังจากส่งคำขอ",
        text: [
          "เราจะตรวจสอบข้อมูลเพื่อยืนยันตัวตนและความเป็นเจ้าของบัญชีก่อนดำเนินการ",
          "เราอาจติดต่อกลับหากต้องการข้อมูลเพิ่มเติมเพื่อยืนยันคำขอ",
          "ข้อมูลที่จำเป็นต้องเก็บรักษาตามกฎหมายอาจถูกเก็บไว้ตามระยะเวลาที่กฎหมายกำหนด"
        ]
      },
      {
        title: "ยกเลิกการเชื่อมต่อ Facebook",
        text: [
          "คุณสามารถลบ SASI POS ออกจากรายการแอปและเว็บไซต์ที่เชื่อมต่อในตั้งค่าบัญชี Facebook ได้",
          "การยกเลิกการเชื่อมต่อ Facebook ไม่ได้ลบข้อมูลที่ SASI POS จัดเก็บไว้โดยอัตโนมัติ หากต้องการลบข้อมูลดังกล่าว โปรดส่งคำขอตามขั้นตอนด้านบน"
        ]
      }
    ],
    requestLabel: "ส่งคำขอลบข้อมูลทางอีเมล",
    contact: "อีเมลติดต่อ",
    policyLink: "อ่านนโยบายความเป็นส่วนตัว",
    footer: "© SASI POS. All rights reserved."
  },
  en: {
    title: "User Data Deletion",
    subtitle: "SASI POS",
    updated: "How to submit a deletion request",
    intro:
      "You may request deletion of your SASI POS account and the personal information associated with it by following the steps below.",
    sections: [
      {
        title: "How to submit a request",
        text: [
          "Email us from the address associated with your SASI POS account.",
          "Include your account name or store name and specify whether you want your account or particular information deleted.",
          "For requests related to Facebook integration, include the connected Page or account."
        ]
      },
      {
        title: "What happens next",
        text: [
          "We will verify your identity and account ownership before processing the request.",
          "We may contact you if we need additional information to verify your request.",
          "Information that must be retained by law may be kept for the period required."
        ]
      },
      {
        title: "Disconnect Facebook",
        text: [
          "You can remove SASI POS from the apps and websites connected to your Facebook account in Facebook settings.",
          "Disconnecting Facebook does not automatically delete information already stored by SASI POS. To request deletion of that information, follow the steps above."
        ]
      }
    ],
    requestLabel: "Email a data deletion request",
    contact: "Contact email",
    policyLink: "Read our Privacy Policy",
    footer: "© SASI POS. All rights reserved."
  }
};

export default function DataDeletion() {
  const [language, setLanguage] = useState("th");
  const data = content[language];

  return (
    <div className="policy-page">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-icon">S</span>
          <span>SASI POS</span>
        </a>

        <button
          className="language-button"
          onClick={() => setLanguage(language === "th" ? "en" : "th")}
        >
          {language === "th" ? "EN English" : "TH ภาษาไทย"}
        </button>
      </header>

      <main className="container">
        <div className="hero">
          <div className="hero-label">SASI POS / DATA RIGHTS</div>
          <h1>{data.title}</h1>
          <p>{data.subtitle}</p>
          <span className="updated">{data.updated}</span>
        </div>

        <section className="policy-card">
          <p className="intro">{data.intro}</p>

          {data.sections.map((section) => (
            <section className="policy-section" key={section.title}>
              <h2>{section.title}</h2>
              <ul>
                {section.text.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}

          <section className="contact-section">
            <h2>{data.contact}</h2>
            <a
              href={`mailto:sasipos@gmail.com?subject=${encodeURIComponent(
                language === "th" ? "คำขอลบข้อมูล SASI POS" : "SASI POS data deletion request"
              )}`}
              className="email-link"
            >
              sasipos@gmail.com
            </a>
            <p>
              <Link to="/policy" className="email-link">
                {data.policyLink}
              </Link>
            </p>
          </section>
        </section>

        <footer>{data.footer}</footer>
      </main>
    </div>
  );
}
