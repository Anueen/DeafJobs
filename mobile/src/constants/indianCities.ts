
import type {
  PreferredLocation,
} from '../services/onboardingService';

const CITIES_BY_STATE: Record<string, string[]> = {
  'Punjab': [
    'Mohali',
    'Ludhiana',
    'Amritsar',
    'Jalandhar',
    'Patiala',
    'Bathinda',
    'Pathankot',
    'Hoshiarpur',
    'Kharar',
    'Zirakpur',
    'Rajpura',
    'Moga',
    'Firozpur',
    'Sangrur',
    'Rupnagar',
  ],

  'Chandigarh': [
    'Chandigarh',
  ],

  'Delhi': [
    'New Delhi',
    'Delhi',
  ],

  'Haryana': [
    'Gurugram',
    'Faridabad',
    'Panchkula',
    'Ambala',
    'Karnal',
    'Panipat',
    'Hisar',
    'Rohtak',
    'Sonipat',
    'Kurukshetra',
    'Yamunanagar',
  ],

  'Uttar Pradesh': [
    'Noida',
    'Greater Noida',
    'Ghaziabad',
    'Lucknow',
    'Kanpur',
    'Agra',
    'Varanasi',
    'Meerut',
    'Bareilly',
    'Prayagraj',
    'Gorakhpur',
    'Mathura',
    'Aligarh',
    'Moradabad',
  ],

  'Maharashtra': [
    'Mumbai',
    'Navi Mumbai',
    'Pune',
    'Thane',
    'Nagpur',
    'Nashik',
    'Chhatrapati Sambhajinagar',
    'Kolhapur',
    'Solapur',
    'Amravati',
    'Pimpri-Chinchwad',
  ],

  'Karnataka': [
    'Bengaluru',
    'Mysuru',
    'Mangaluru',
    'Hubballi',
    'Belagavi',
    'Shivamogga',
    'Tumakuru',
    'Udupi',
  ],

  'Telangana': [
    'Hyderabad',
    'Secunderabad',
    'Warangal',
    'Karimnagar',
    'Nizamabad',
  ],

  'Tamil Nadu': [
    'Chennai',
    'Coimbatore',
    'Madurai',
    'Tiruchirappalli',
    'Salem',
    'Tiruppur',
    'Erode',
    'Vellore',
    'Hosur',
    'Tirunelveli',
  ],

  'Gujarat': [
    'Ahmedabad',
    'Surat',
    'Vadodara',
    'Rajkot',
    'Gandhinagar',
    'Bhavnagar',
    'Jamnagar',
    'Anand',
    'Vapi',
  ],

  'Rajasthan': [
    'Jaipur',
    'Jodhpur',
    'Udaipur',
    'Kota',
    'Ajmer',
    'Bikaner',
    'Alwar',
    'Bhilwara',
  ],

  'Madhya Pradesh': [
    'Indore',
    'Bhopal',
    'Jabalpur',
    'Gwalior',
    'Ujjain',
    'Sagar',
  ],

  'West Bengal': [
    'Kolkata',
    'Howrah',
    'Siliguri',
    'Durgapur',
    'Asansol',
  ],

  'Kerala': [
    'Kochi',
    'Thiruvananthapuram',
    'Kozhikode',
    'Thrissur',
    'Kannur',
    'Kollam',
    'Palakkad',
  ],

  'Andhra Pradesh': [
    'Visakhapatnam',
    'Vijayawada',
    'Guntur',
    'Tirupati',
    'Nellore',
    'Kurnool',
    'Rajamahendravaram',
  ],

  'Bihar': [
    'Patna',
    'Gaya',
    'Muzaffarpur',
    'Bhagalpur',
    'Darbhanga',
  ],

  'Jharkhand': [
    'Ranchi',
    'Jamshedpur',
    'Dhanbad',
    'Bokaro',
  ],

  'Odisha': [
    'Bhubaneswar',
    'Cuttack',
    'Rourkela',
    'Sambalpur',
    'Berhampur',
  ],

  'Chhattisgarh': [
    'Raipur',
    'Bilaspur',
    'Bhilai',
    'Durg',
  ],

  'Uttarakhand': [
    'Dehradun',
    'Haridwar',
    'Haldwani',
    'Rudrapur',
    'Rishikesh',
  ],

  'Himachal Pradesh': [
    'Shimla',
    'Solan',
    'Baddi',
    'Dharamshala',
    'Mandi',
  ],

  'Jammu and Kashmir': [
    'Jammu',
    'Srinagar',
    'Anantnag',
  ],

  'Ladakh': [
    'Leh',
    'Kargil',
  ],

  'Assam': [
    'Guwahati',
    'Dibrugarh',
    'Silchar',
    'Jorhat',
    'Tezpur',
  ],

  'Goa': [
    'Panaji',
    'Margao',
    'Vasco da Gama',
    'Mapusa',
  ],

  'Manipur': ['Imphal'],
  'Meghalaya': ['Shillong', 'Tura'],
  'Mizoram': ['Aizawl'],
  'Nagaland': ['Kohima', 'Dimapur'],
  'Tripura': ['Agartala'],
  'Sikkim': ['Gangtok'],
  'Arunachal Pradesh': ['Itanagar'],
  'Puducherry': ['Puducherry', 'Karaikal'],

  'Andaman and Nicobar Islands': [
    'Sri Vijaya Puram',
  ],

  'Dadra and Nagar Haveli and Daman and Diu': [
    'Silvassa',
    'Daman',
    'Diu',
  ],

  'Lakshadweep': ['Kavaratti'],
};

export const INDIAN_CITIES: PreferredLocation[] =
  Object.entries(CITIES_BY_STATE).flatMap(
    ([state, cities]) =>
      cities.map(city => ({
        city,
        state,
      }))
  );

export const POPULAR_CITIES: PreferredLocation[] = [
  { city: 'New Delhi', state: 'Delhi' },
  { city: 'Bengaluru', state: 'Karnataka' },
  { city: 'Mumbai', state: 'Maharashtra' },
  { city: 'Hyderabad', state: 'Telangana' },
  { city: 'Pune', state: 'Maharashtra' },
  { city: 'Chennai', state: 'Tamil Nadu' },
  { city: 'Chandigarh', state: 'Chandigarh' },
  { city: 'Mohali', state: 'Punjab' },
  { city: 'Noida', state: 'Uttar Pradesh' },
  { city: 'Gurugram', state: 'Haryana' },
];

export const getLocationKey = (
  location: PreferredLocation
) =>
  `${location.city.toLowerCase()}|${location.state.toLowerCase()}`;

export const formatLocation = (
  location: PreferredLocation
) =>
  location.city === location.state
    ? location.city
    : `${location.city}, ${location.state}`;
