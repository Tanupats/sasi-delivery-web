
import { useState } from "react";
import { Link } from "react-router-dom";
import "./App.css";
import "./policy.css";

const content = {
  th: {
    title: "นโยบายความเป็นส่วนตัว",
    subtitle: "SASI POS",
    updated: "วันที่มีผลบังคับใช้: [ระบุวันที่เผยแพร่]",
    intro:
      "SASI POS ให้ความสำคัญกับความเป็นส่วนตัวและการรักษาความปลอดภัยของข้อมูลผู้ใช้งาน นโยบายนี้อธิบายถึงวิธีการเก็บรวบรวม ใช้ เปิดเผย และจัดเก็บข้อมูลเมื่อคุณใช้บริการ SASI POS",
    sections: [
      {
        title: "1. ข้อมูลที่เราเก็บรวบรวม",
        text: [
          "ข้อมูลบัญชีผู้ใช้งาน เช่น ชื่อ อีเมล และข้อมูลที่ใช้ในการเข้าสู่ระบบ",
          "ข้อมูลร้านค้า เช่น ชื่อร้านค้า รายการสินค้า ราคา และข้อมูลการขายที่ผู้ใช้งานบันทึกในระบบ",
          "ข้อมูลการใช้งาน เช่น ประวัติการเข้าใช้งานและข้อมูลทางเทคนิคที่จำเป็นต่อการให้บริการ",
          "ข้อมูลจาก Facebook เช่น ชื่อบัญชี รหัสผู้ใช้ และข้อมูลเพจที่เลือกเชื่อมต่อ เฉพาะกรณีที่ผู้ใช้งานเลือกเชื่อมต่อ Facebook และอนุญาตให้เข้าถึงข้อมูล"
        ]
      },
      {
        title: "2. วัตถุประสงค์ในการใช้ข้อมูล",
        text: [
          "เพื่อให้บริการระบบจัดการร้านค้าและระบบ POS",
          "เพื่อยืนยันตัวตนและจัดการบัญชีผู้ใช้งาน",
          "เพื่อจัดเก็บข้อมูลสินค้า รายการขาย และข้อมูลร้านค้า",
          "เพื่อเชื่อมต่อกับบริการภายนอก เช่น Facebook ตามสิทธิ์ที่ผู้ใช้งานอนุญาต",
          "เพื่อปรับปรุงประสิทธิภาพ ความปลอดภัย และการให้บริการ"
        ]
      },
      {
        title: "3. การเชื่อมต่อ Facebook",
        text: [
          "ในกรณีที่ SASI POS เปิดให้บริการเชื่อมต่อ Facebook ผู้ใช้งานสามารถเลือกเข้าสู่ระบบและอนุญาตให้แอปเข้าถึงข้อมูลตามสิทธิ์ที่ร้องขอ",
          "ข้อมูลจาก Facebook จะถูกนำมาใช้เฉพาะตามวัตถุประสงค์ของฟังก์ชันที่ผู้ใช้งานเลือก เช่น การแสดงรายชื่อเพจหรือการเชื่อมต่อเพจ",
          "SASI POS จะไม่ขอข้อมูลเกินกว่าที่จำเป็นต่อการให้บริการ และจะไม่ใช้ข้อมูลดังกล่าวเพื่อวัตถุประสงค์อื่นโดยไม่ได้รับอนุญาต",
          "ผู้ใช้งานสามารถยกเลิกการเชื่อมต่อแอปได้ผ่านการตั้งค่าบัญชี Facebook"
        ]
      },
      {
        title: "4. การเปิดเผยข้อมูล",
        text: [
          "เราจะไม่ขายหรือให้เช่าข้อมูลส่วนบุคคลของผู้ใช้งานแก่บุคคลภายนอก",
          "เราอาจเปิดเผยข้อมูลแก่ผู้ให้บริการระบบที่จำเป็นต่อการดำเนินงาน เช่น ผู้ให้บริการโฮสติ้งหรือฐานข้อมูล โดยจำกัดการเข้าถึงเท่าที่จำเป็น",
          "เราอาจเปิดเผยข้อมูลเมื่อมีหน้าที่ต้องปฏิบัติตามกฎหมายหรือคำสั่งจากหน่วยงานที่มีอำนาจ"
        ]
      },
      {
        title: "5. การจัดเก็บและรักษาความปลอดภัย",
        text: [
          "เราดำเนินมาตรการที่เหมาะสมเพื่อป้องกันการเข้าถึง การใช้ หรือการเปิดเผยข้อมูลโดยไม่ได้รับอนุญาต",
          "ข้อมูลจะถูกเก็บรักษาเท่าที่จำเป็นต่อวัตถุประสงค์ในการให้บริการหรือเท่าที่กฎหมายกำหนด",
          "การเข้าถึงข้อมูลจะจำกัดเฉพาะผู้ที่มีความจำเป็นในการปฏิบัติงาน"
        ]
      },
      {
        title: "6. สิทธิของผู้ใช้งาน",
        text: [
          "ผู้ใช้งานสามารถขอเข้าถึง แก้ไข หรือขอลบข้อมูลส่วนบุคคลของตนได้ตามสิทธิที่กฎหมายกำหนด",
          "ผู้ใช้งานสามารถยกเลิกการเชื่อมต่อ Facebook ได้จากการตั้งค่าบัญชี Facebook",
          "การยกเลิกการเชื่อมต่อ Facebook ไม่ได้หมายความว่าข้อมูลที่ SASI POS จัดเก็บไว้จะถูกลบโดยอัตโนมัติ ผู้ใช้งานสามารถส่งคำขอลบข้อมูลแยกต่างหากได้"
        ]
      },
      {
        title: "7. การลบข้อมูล",
        text: [
          "ผู้ใช้งานสามารถส่งคำขอลบบัญชีหรือข้อมูลที่เกี่ยวข้องกับการใช้งาน SASI POS ได้ที่หน้าการลบข้อมูลผู้ใช้งาน",
          "โปรดระบุอีเมลหรือข้อมูลบัญชีที่ใช้สมัครสมาชิก เพื่อให้เราตรวจสอบคำขอ",
          "เราจะดำเนินการตรวจสอบและลบข้อมูลตามความเหมาะสมและข้อกำหนดของกฎหมาย ทั้งนี้ ข้อมูลบางส่วนอาจจำเป็นต้องเก็บรักษาไว้ตามกฎหมาย"
        ]
      },
      {
        title: "8. การเปลี่ยนแปลงนโยบาย",
        text: [
          "เราอาจปรับปรุงนโยบายความเป็นส่วนตัวนี้เป็นครั้งคราว โดยจะแสดงฉบับล่าสุดไว้บนเว็บไซต์ของ SASI POS"
        ]
      }
    ],
    contactTitle: "9. ติดต่อเรา",
    contactText:
      "หากมีคำถามเกี่ยวกับนโยบายความเป็นส่วนตัว หรือต้องการขอใช้สิทธิเกี่ยวกับข้อมูลส่วนบุคคล สามารถติดต่อเราได้ที่",
    email: "sasipos@gmail.com",
    footer: "© SASI POS. All rights reserved."
  },
  en: {
    title: "Privacy Policy",
    subtitle: "SASI POS",
    updated: "Effective date: [Insert publication date]",
    intro:
      "SASI POS values your privacy and is committed to protecting your personal information. This Privacy Policy explains how we collect, use, disclose, and store information when you use SASI POS.",
    sections: [
      {
        title: "1. Information We Collect",
        text: [
          "Account information, such as your name, email address, and login information.",
          "Business information, such as store names, products, prices, and sales records entered by users.",
          "Usage information, such as login history and technical information necessary to provide our services.",
          "Facebook information, such as account name, user ID, and selected Page information, only if you choose to connect Facebook and grant the requested permissions."
        ]
      },
      {
        title: "2. How We Use Information",
        text: [
          "To provide our POS and business management services.",
          "To authenticate users and manage user accounts.",
          "To store product, sales, and business information.",
          "To connect with third-party services, such as Facebook, based on permissions granted by users.",
          "To improve service performance, security, and user experience."
        ]
      },
      {
        title: "3. Facebook Integration",
        text: [
          "If Facebook integration is made available in SASI POS, users may sign in and authorize the app to access information according to the permissions requested.",
          "Facebook information will only be used for the features selected by the user, such as displaying available Pages or connecting a Page.",
          "SASI POS will not request more information than is necessary for the relevant service or use such information for unrelated purposes without authorization.",
          "Users may remove the app's access through their Facebook account settings."
        ]
      },
      {
        title: "4. Information Sharing",
        text: [
          "We do not sell or rent users' personal information to third parties.",
          "We may share information with service providers necessary to operate our services, such as hosting or database providers, subject to appropriate access restrictions.",
          "We may disclose information when required by applicable law or a lawful request from an authorized authority."
        ]
      },
      {
        title: "5. Data Storage and Security",
        text: [
          "We implement reasonable measures to protect information against unauthorized access, use, or disclosure.",
          "Information is retained only for as long as necessary for the purposes described in this policy or as required by law.",
          "Access to information is restricted to personnel who need it to perform their duties."
        ]
      },
      {
        title: "6. Your Rights",
        text: [
          "You may request access to, correction of, or deletion of your personal information, subject to applicable law.",
          "You may disconnect Facebook through your Facebook account settings.",
          "Disconnecting Facebook does not automatically delete information already stored by SASI POS. You may submit a separate deletion request."
        ]
      },
      {
        title: "7. Data Deletion",
        text: [
          "You may request deletion of your SASI POS account or related information on our User Data Deletion page.",
          "Please provide the email address or account information associated with your account so we can verify your request.",
          "We will review and process deletion requests as appropriate and in accordance with applicable law. Certain information may need to be retained where legally required."
        ]
      },
      {
        title: "8. Changes to This Policy",
        text: [
          "We may update this Privacy Policy from time to time. The latest version will be published on the SASI POS website."
        ]
      }
    ],
    contactTitle: "9. Contact Us",
    contactText:
      "If you have questions about this Privacy Policy or wish to exercise your data protection rights, please contact us:",
    email: "sasipos@gmail.com",
    footer: "© SASI POS. All rights reserved."
  }
};

export default function Policy() {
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
          <div className="hero-label">SASI POS / LEGAL</div>
          <h1>{data.title}</h1>
          <p>{data.subtitle}</p>
          <span className="updated">{data.updated}</span>
        </div>

        <section className="policy-card">
          <p className="intro">{data.intro}</p>

          {data.sections.map((section, index) => (
            <section className="policy-section" key={index}>
              <h2>{section.title}</h2>
              <ul>
                {section.text.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              {index === 6 && (
                <Link to="/data-deletion" className="email-link">
                  {language === "th"
                    ? "ไปที่หน้าการลบข้อมูลผู้ใช้งาน"
                    : "Visit the User Data Deletion page"}
                </Link>
              )}
            </section>
          ))}

          <section className="contact-section">
            <h2>{data.contactTitle}</h2>
            <p>{data.contactText}</p>
            <a href={`mailto:${data.email}`} className="email-link">
              {data.email}
            </a>
          </section>
        </section>

        <footer>{data.footer}</footer>
      </main>
    </div>
  );
}
