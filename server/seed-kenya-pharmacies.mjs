import mysql from 'mysql2/promise';

const kenyaPharmacies = [
  // Nairobi Pharmacies
  {
    name: "Nairobi Central Pharmacy",
    address: "Kenyatta Avenue",
    city: "Nairobi",
    county: "Nairobi",
    latitude: -1.2865,
    longitude: 36.8172,
    phone: "+254 20 2222222",
    email: "info@nairobicentral.co.ke",
    openingHours: "08:00-22:00",
    operatingDays: "Mon-Sun",
    insuranceProviders: "NHIF,Jubilee,APA",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
  {
    name: "Westlands Pharmacy",
    address: "Westlands, Nairobi",
    city: "Nairobi",
    county: "Nairobi",
    latitude: -1.2521,
    longitude: 36.8019,
    phone: "+254 20 3333333",
    email: "contact@westlandspharm.co.ke",
    openingHours: "07:00-23:00",
    operatingDays: "Mon-Sun",
    insuranceProviders: "NHIF,AMREF,Britam",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
  {
    name: "Kilimani Pharmacy",
    address: "Kilimani, Nairobi",
    city: "Nairobi",
    county: "Nairobi",
    latitude: -1.3031,
    longitude: 36.7855,
    phone: "+254 20 4444444",
    email: "kilimani@pharmacy.co.ke",
    openingHours: "08:00-21:00",
    operatingDays: "Mon-Sun",
    insuranceProviders: "NHIF,Jubilee",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
  {
    name: "Karen Pharmacy",
    address: "Karen, Nairobi",
    city: "Nairobi",
    county: "Nairobi",
    latitude: -1.3521,
    longitude: 36.7214,
    phone: "+254 20 5555555",
    email: "karen@pharmacy.co.ke",
    openingHours: "07:30-20:00",
    operatingDays: "Mon-Sat",
    insuranceProviders: "NHIF,APA,Jubilee",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
  // Mombasa Pharmacies
  {
    name: "Mombasa Central Pharmacy",
    address: "Moi Avenue, Mombasa",
    city: "Mombasa",
    county: "Mombasa",
    latitude: -4.0435,
    longitude: 39.6682,
    phone: "+254 41 2222222",
    email: "info@mombasapharm.co.ke",
    openingHours: "08:00-20:00",
    operatingDays: "Mon-Sun",
    insuranceProviders: "NHIF,Jubilee",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
  {
    name: "Diani Beach Pharmacy",
    address: "Diani, Mombasa",
    city: "Mombasa",
    county: "Mombasa",
    latitude: -4.3369,
    longitude: 39.5831,
    phone: "+254 41 3333333",
    email: "diani@pharmacy.co.ke",
    openingHours: "08:00-22:00",
    operatingDays: "Mon-Sun",
    insuranceProviders: "NHIF,APA",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
  // Kisumu Pharmacies
  {
    name: "Kisumu Central Pharmacy",
    address: "Jomo Kenyatta Avenue, Kisumu",
    city: "Kisumu",
    county: "Kisumu",
    latitude: -0.1022,
    longitude: 34.7617,
    phone: "+254 57 2222222",
    email: "info@kisumupharm.co.ke",
    openingHours: "08:00-20:00",
    operatingDays: "Mon-Sun",
    insuranceProviders: "NHIF,Jubilee",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
  // Nakuru Pharmacies
  {
    name: "Nakuru Pharmacy",
    address: "Kenyatta Avenue, Nakuru",
    city: "Nakuru",
    county: "Nakuru",
    latitude: -0.2833,
    longitude: 35.8667,
    phone: "+254 51 2222222",
    email: "info@nakurupharm.co.ke",
    openingHours: "08:00-20:00",
    operatingDays: "Mon-Sun",
    insuranceProviders: "NHIF,APA",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
  // Eldoret Pharmacies
  {
    name: "Eldoret Pharmacy",
    address: "Uganda Road, Eldoret",
    city: "Eldoret",
    county: "Uasin Gishu",
    latitude: 0.5143,
    longitude: 35.2799,
    phone: "+254 53 2222222",
    email: "info@eldoretpharm.co.ke",
    openingHours: "08:00-20:00",
    operatingDays: "Mon-Sun",
    insuranceProviders: "NHIF,Jubilee",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
  // Kericho Pharmacies
  {
    name: "Kericho Pharmacy",
    address: "Kenyatta Street, Kericho",
    city: "Kericho",
    county: "Kericho",
    latitude: -0.3667,
    longitude: 35.2833,
    phone: "+254 52 2222222",
    email: "info@keripharm.co.ke",
    openingHours: "08:00-20:00",
    operatingDays: "Mon-Sun",
    insuranceProviders: "NHIF",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
  // Thika Pharmacies
  {
    name: "Thika Pharmacy",
    address: "Murang'a Road, Thika",
    city: "Thika",
    county: "Kiambu",
    latitude: -1.0333,
    longitude: 37.0833,
    phone: "+254 67 2222222",
    email: "info@thikapharm.co.ke",
    openingHours: "08:00-20:00",
    operatingDays: "Mon-Sun",
    insuranceProviders: "NHIF,APA",
    paymentMethods: "Cash,Card,M-Pesa",
    verified: true,
    active: true,
  },
];

async function seedPharmacies() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'afya',
    });

    console.log('Connected to database');

    for (const pharmacy of kenyaPharmacies) {
      const query = `
        INSERT INTO pharmacies (
          name, address, city, county, latitude, longitude, phone, email,
          openingHours, operatingDays, insuranceProviders, paymentMethods,
          verified, active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await connection.execute(query, [
        pharmacy.name,
        pharmacy.address,
        pharmacy.city,
        pharmacy.county,
        pharmacy.latitude,
        pharmacy.longitude,
        pharmacy.phone,
        pharmacy.email,
        pharmacy.openingHours,
        pharmacy.operatingDays,
        pharmacy.insuranceProviders,
        pharmacy.paymentMethods,
        pharmacy.verified ? 1 : 0,
        pharmacy.active ? 1 : 0,
      ]);

      console.log(`✓ Inserted: ${pharmacy.name}`);
    }

    console.log(`\n✅ Successfully seeded ${kenyaPharmacies.length} Kenya pharmacies!`);
    await connection.end();
  } catch (error) {
    console.error('Error seeding pharmacies:', error);
    process.exit(1);
  }
}

seedPharmacies();
