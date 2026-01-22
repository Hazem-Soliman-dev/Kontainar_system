"use client";

import { useState, useEffect } from "react";
import { addressAPI } from "@/services/api";
import { useTranslation } from "react-i18next";

// Helper function to render country options
const renderCountryOptions = () => {
  const countries = [
    { value: "---", label: "---", provinces: "[]" },
    {
      value: "Australia",
      label: "Australia",
      provinces:
        "[['Australian Capital Territory','Australian Capital Territory'],['New South Wales','New South Wales'],['Northern Territory','Northern Territory'],['Queensland','Queensland'],['South Australia','South Australia'],['Tasmania','Tasmania'],['Victoria','Victoria'],['Western Australia','Western Australia']]",
    },
    { value: "Austria", label: "Austria", provinces: "[]" },
    { value: "Belgium", label: "Belgium", provinces: "[]" },
    {
      value: "Canada",
      label: "Canada",
      provinces:
        "[['Alberta','Alberta'],['British Columbia','British Columbia'],['Manitoba','Manitoba'],['New Brunswick','New Brunswick'],['Newfoundland and Labrador','Newfoundland and Labrador'],['Northwest Territories','Northwest Territories'],['Nova Scotia','Nova Scotia'],['Nunavut','Nunavut'],['Ontario','Ontario'],['Prince Edward Island','Prince Edward Island'],['Quebec','Quebec'],['Saskatchewan','Saskatchewan'],['Yukon','Yukon']]",
    },
    { value: "Czech Republic", label: "Czechia", provinces: "[]" },
    { value: "Denmark", label: "Denmark", provinces: "[]" },
    { value: "Finland", label: "Finland", provinces: "[]" },
    { value: "France", label: "France", provinces: "[]" },
    { value: "Germany", label: "Germany", provinces: "[]" },
    {
      value: "Hong Kong",
      label: "Hong Kong SAR",
      provinces:
        "[['Hong Kong Island','Hong Kong Island'],['Kowloon','Kowloon'],['New Territories','New Territories']]",
    },
    {
      value: "Ireland",
      label: "Ireland",
      provinces:
        "[['Carlow','Carlow'],['Cavan','Cavan'],['Clare','Clare'],['Cork','Cork'],['Donegal','Donegal'],['Dublin','Dublin'],['Galway','Galway'],['Kerry','Kerry'],['Kildare','Kildare'],['Kilkenny','Kilkenny'],['Laois','Laois'],['Leitrim','Leitrim'],['Limerick','Limerick'],['Longford','Longford'],['Louth','Louth'],['Mayo','Mayo'],['Meath','Meath'],['Monaghan','Monaghan'],['Offaly','Offaly'],['Roscommon','Roscommon'],['Sligo','Sligo'],['Tipperary','Tipperary'],['Waterford','Waterford'],['Westmeath','Westmeath'],['Wexford','Wexford'],['Wicklow','Wicklow']]",
    },
    { value: "Israel", label: "Israel", provinces: "[]" },
    {
      value: "Italy",
      label: "Italy",
      provinces:
        "[['Agrigento','Agrigento'],['Alessandria','Alessandria'],['Ancona','Ancona'],['Aosta','Aosta Valley'],['Arezzo','Arezzo'],['Ascoli Piceno','Ascoli Piceno'],['Asti','Asti'],['Avellino','Avellino'],['Bari','Bari'],['Barletta-Andria-Trani','Barletta-Andria-Trani'],['Belluno','Belluno'],['Benevento','Benevento'],['Bergamo','Bergamo'],['Biella','Biella'],['Bologna','Bologna'],['Bolzano','South Tyrol'],['Brescia','Brescia'],['Brindisi','Brindisi'],['Cagliari','Cagliari'],['Caltanissetta','Caltanissetta'],['Campobasso','Campobasso'],['Carbonia-Iglesias','Carbonia-Iglesias'],['Caserta','Caserta'],['Catania','Catania'],['Catanzaro','Catanzaro'],['Chieti','Chieti'],['Como','Como'],['Cosenza','Cosenza'],['Cremona','Cremona'],['Crotone','Crotone'],['Cuneo','Cuneo'],['Enna','Enna'],['Fermo','Fermo'],['Ferrara','Ferrara'],['Firenze','Florence'],['Foggia','Foggia'],['Forlì-Cesena','Forlì-Cesena'],['Frosinone','Frosinone'],['Genova','Genoa'],['Gorizia','Gorizia'],['Grosseto','Grosseto'],['Imperia','Imperia'],['Isernia','Isernia'],['L'Aquila','L'Aquila'],['La Spezia','La Spezia'],['Latina','Latina'],['Lecce','Lecce'],['Lecco','Lecco'],['Livorno','Livorno'],['Lodi','Lodi'],['Lucca','Lucca'],['Macerata','Macerata'],['Mantova','Mantua'],['Massa-Carrara','Massa and Carrara'],['Matera','Matera'],['Medio Campidano','Medio Campidano'],['Messina','Messina'],['Milano','Milan'],['Modena','Modena'],['Monza e Brianza','Monza and Brianza'],['Napoli','Naples'],['Novara','Novara'],['Nuoro','Nuoro'],['Ogliastra','Ogliastra'],['Olbia-Tempio','Olbia-Tempio'],['Oristano','Oristano'],['Padova','Padua'],['Palermo','Palermo'],['Parma','Parma'],['Pavia','Pavia'],['Perugia','Perugia'],['Pesaro e Urbino','Pesaro and Urbino'],['Pescara','Pescara'],['Piacenza','Piacenza'],['Pisa','Pisa'],['Pistoia','Pistoia'],['Pordenone','Pordenone'],['Potenza','Potenza'],['Prato','Prato'],['Ragusa','Ragusa'],['Ravenna','Ravenna'],['Reggio Calabria','Reggio Calabria'],['Reggio Emilia','Reggio Emilia'],['Rieti','Rieti'],['Rimini','Rimini'],['Roma','Rome'],['Rovigo','Rovigo'],['Salerno','Salerno'],['Sassari','Sassari'],['Savona','Savona'],['Siena','Siena'],['Siracusa','Syracuse'],['Sondrio','Sondrio'],['Taranto','Taranto'],['Teramo','Teramo'],['Terni','Terni'],['Torino','Turin'],['Trapani','Trapani'],['Trento','Trentino'],['Treviso','Treviso'],['Trieste','Trieste'],['Udine','Udine'],['Varese','Varese'],['Venezia','Venice'],['Verbano-Cusio-Ossola','Verbano-Cusio-Ossola'],['Vercelli','Vercelli'],['Verona','Verona'],['Vibo Valentia','Vibo Valentia'],['Vicenza','Vicenza'],['Viterbo','Viterbo']]",
    },
    {
      value: "Japan",
      label: "Japan",
      provinces:
        "[['Aichi','Aichi'],['Akita','Akita'],['Aomori','Aomori'],['Chiba','Chiba'],['Ehime','Ehime'],['Fukui','Fukui'],['Fukuoka','Fukuoka'],['Fukushima','Fukushima'],['Gifu','Gifu'],['Gunma','Gunma'],['Hiroshima','Hiroshima'],['Hokkaidō','Hokkaido'],['Hyōgo','Hyogo'],['Ibaraki','Ibaraki'],['Ishikawa','Ishikawa'],['Iwate','Iwate'],['Kagawa','Kagawa'],['Kagoshima','Kagoshima'],['Kanagawa','Kanagawa'],['Kumamoto','Kumamoto'],['Kyōto','Kyoto'],['Kōchi','Kochi'],['Mie','Mie'],['Miyagi','Miyagi'],['Miyazaki','Miyazaki'],['Nagano','Nagano'],['Nagasaki','Nagasaki'],['Nara','Nara'],['Niigata','Niigata'],['Okayama','Okayama'],['Okinawa','Okinawa'],['Saga','Saga'],['Saitama','Saitama'],['Shiga','Shiga'],['Shimane','Shimane'],['Shizuoka','Shizuoka'],['Tochigi','Tochigi'],['Tokushima','Tokushima'],['Tottori','Tottori'],['Toyama','Toyama'],['Tōkyō','Tokyo'],['Wakayama','Wakayama'],['Yamagata','Yamagata'],['Yamaguchi','Yamaguchi'],['Yamanashi','Yamanashi'],['Ōita','Oita'],['Ōsaka','Osaka']]",
    },
    {
      value: "Malaysia",
      label: "Malaysia",
      provinces:
        "[['Johor','Johor'],['Kedah','Kedah'],['Kelantan','Kelantan'],['Kuala Lumpur','Kuala Lumpur'],['Labuan','Labuan'],['Melaka','Malacca'],['Negeri Sembilan','Negeri Sembilan'],['Pahang','Pahang'],['Penang','Penang'],['Perak','Perak'],['Perlis','Perlis'],['Putrajaya','Putrajaya'],['Sabah','Sabah'],['Sarawak','Sarawak'],['Selangor','Selangor'],['Terengganu','Terengganu']]",
    },
    { value: "Netherlands", label: "Netherlands", provinces: "[]" },
    {
      value: "New Zealand",
      label: "New Zealand",
      provinces:
        "[['Auckland','Auckland'],['Bay of Plenty','Bay of Plenty'],['Canterbury','Canterbury'],['Chatham Islands','Chatham Islands'],['Gisborne','Gisborne'],['Hawke's Bay','Hawke's Bay'],['Manawatu-Wanganui','Manawatū-Whanganui'],['Marlborough','Marlborough'],['Nelson','Nelson'],['Northland','Northland'],['Otago','Otago'],['Southland','Southland'],['Taranaki','Taranaki'],['Tasman','Tasman'],['Waikato','Waikato'],['Wellington','Wellington'],['West Coast','West Coast']]",
    },
    { value: "Norway", label: "Norway", provinces: "[]" },
    { value: "Poland", label: "Poland", provinces: "[]" },
    {
      value: "Portugal",
      label: "Portugal",
      provinces:
        "[['Aveiro','Aveiro'],['Açores','Azores'],['Beja','Beja'],['Braga','Braga'],['Bragança','Bragança'],['Castelo Branco','Castelo Branco'],['Coimbra','Coimbra'],['Faro','Faro'],['Guarda','Guarda'],['Leiria','Leiria'],['Lisboa','Lisbon'],['Madeira','Madeira'],['Portalegre','Portalegre'],['Porto','Porto'],['Santarém','Santarém'],['Setúbal','Setúbal'],['Viana do Castelo','Viana do Castelo'],['Vila Real','Vila Real'],['Viseu','Viseu'],['Évora','Évora']]",
    },
    { value: "Singapore", label: "Singapore", provinces: "[]" },
    {
      value: "South Korea",
      label: "South Korea",
      provinces:
        "[['Busan','Busan'],['Chungbuk','North Chungcheong'],['Chungnam','South Chungcheong'],['Daegu','Daegu'],['Daejeon','Daejeon'],['Gangwon','Gangwon'],['Gwangju','Gwangju City'],['Gyeongbuk','North Gyeongsang'],['Gyeonggi','Gyeonggi'],['Gyeongnam','South Gyeongsang'],['Incheon','Incheon'],['Jeju','Jeju'],['Jeonbuk','North Jeolla'],['Jeonnam','South Jeolla'],['Sejong','Sejong'],['Seoul','Seoul'],['Ulsan','Ulsan']]",
    },
    {
      value: "Spain",
      label: "Spain",
      provinces:
        "[['A Coruña','A Coruña'],['Albacete','Albacete'],['Alicante','Alicante'],['Almería','Almería'],['Asturias','Asturias Province'],['Badajoz','Badajoz'],['Balears','Balears Province'],['Barcelona','Barcelona'],['Burgos','Burgos'],['Cantabria','Cantabria Province'],['Castellón','Castellón'],['Ceuta','Ceuta'],['Ciudad Real','Ciudad Real'],['Cuenca','Cuenca'],['Cáceres','Cáceres'],['Cádiz','Cádiz'],['Córdoba','Córdoba'],['Girona','Girona'],['Granada','Granada'],['Guadalajara','Guadalajara'],['Guipúzcoa','Gipuzkoa'],['Huelva','Huelva'],['Huesca','Huesca'],['Jaén','Jaén'],['La Rioja','La Rioja Province'],['Las Palmas','Las Palmas'],['León','León'],['Lleida','Lleida'],['Lugo','Lugo'],['Madrid','Madrid Province'],['Melilla','Melilla'],['Murcia','Murcia'],['Málaga','Málaga'],['Navarra','Navarra'],['Ourense','Ourense'],['Palencia','Palencia'],['Pontevedra','Pontevedra'],['Salamanca','Salamanca'],['Santa Cruz de Tenerife','Santa Cruz de Tenerife'],['Segovia','Segovia'],['Sevilla','Seville'],['Soria','Soria'],['Tarragona','Tarragona'],['Teruel','Teruel'],['Toledo','Toledo'],['Valencia','Valencia'],['Valladolid','Valladolid'],['Vizcaya','Biscay'],['Zamora','Zamora'],['Zaragoza','Zaragoza'],['Álava','Álava'],['Ávila','Ávila']]",
    },
    { value: "Sweden", label: "Sweden", provinces: "[]" },
    { value: "Switzerland", label: "Switzerland", provinces: "[]" },
    {
      value: "United Arab Emirates",
      label: "United Arab Emirates",
      provinces:
        "[['Abu Dhabi','Abu Dhabi'],['Ajman','Ajman'],['Dubai','Dubai'],['Fujairah','Fujairah'],['Ras al-Khaimah','Ras al-Khaimah'],['Sharjah','Sharjah'],['Umm al-Quwain','Umm al-Quwain']]",
    },
    {
      value: "United Kingdom",
      label: "United Kingdom",
      provinces:
        "[['British Forces','British Forces'],['England','England'],['Northern Ireland','Northern Ireland'],['Scotland','Scotland'],['Wales','Wales']]",
    },
    {
      value: "United States",
      label: "United States",
      provinces:
        "[['Alabama','Alabama'],['Alaska','Alaska'],['American Samoa','American Samoa'],['Arizona','Arizona'],['Arkansas','Arkansas'],['Armed Forces Americas','Armed Forces Americas'],['Armed Forces Europe','Armed Forces Europe'],['Armed Forces Pacific','Armed Forces Pacific'],['California','California'],['Colorado','Colorado'],['Connecticut','Connecticut'],['Delaware','Delaware'],['District of Columbia','Washington DC'],['Federated States of Micronesia','Micronesia'],['Florida','Florida'],['Georgia','Georgia'],['Guam','Guam'],['Hawaii','Hawaii'],['Idaho','Idaho'],['Illinois','Illinois'],['Indiana','Indiana'],['Iowa','Iowa'],['Kansas','Kansas'],['Kentucky','Kentucky'],['Louisiana','Louisiana'],['Maine','Maine'],['Marshall Islands','Marshall Islands'],['Maryland','Maryland'],['Massachusetts','Massachusetts'],['Michigan','Michigan'],['Minnesota','Minnesota'],['Mississippi','Mississippi'],['Missouri','Missouri'],['Montana','Montana'],['Nebraska','Nebraska'],['Nevada','Nevada'],['New Hampshire','New Hampshire'],['New Jersey','New Jersey'],['New Mexico','New Mexico'],['New York','New York'],['North Carolina','North Carolina'],['North Dakota','North Dakota'],['Northern Mariana Islands','Northern Mariana Islands'],['Ohio','Ohio'],['Oklahoma','Oklahoma'],['Oregon','Oregon'],['Palau','Palau'],['Pennsylvania','Pennsylvania'],['Puerto Rico','Puerto Rico'],['Rhode Island','Rhode Island'],['South Carolina','South Carolina'],['South Dakota','South Dakota'],['Tennessee','Tennessee'],['Texas','Texas'],['Utah','Utah'],['Vermont','Vermont'],['Virgin Islands','U.S. Virgin Islands'],['Virginia','Virginia'],['Washington','Washington'],['West Virginia','West Virginia'],['Wisconsin','Wisconsin'],['Wyoming','Wyoming']]",
    },
    { value: "Vietnam", label: "Vietnam", provinces: "[]" },
  ];

  return countries.map((country) => (
    <option
      key={country.value}
      value={country.value}
      data-provinces={country.provinces}
    >
      {country.label}
    </option>
  ));
};

export default function AccountAddress() {
  const { t } = useTranslation();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form state for new address
  const [newAddress, setNewAddress] = useState({
    first_name: "",
    last_name: "",
    company: "",
    address: "",
    city: "",
    province: "",
    country: "",
    postal_code: "",
    phone: "",
    is_default: false,
  });

  // Form state for editing address
  const [editAddress, setEditAddress] = useState({
    first_name: "",
    last_name: "",
    company: "",
    address: "",
    city: "",
    province: "",
    country: "",
    postal_code: "",
    phone: "",
    is_default: false,
  });

  // Fetch addresses on mount
  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const response = await addressAPI.getAll();
      setAddresses(response.data || response || []);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to load addresses",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAddress = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const addressData = {
        first_name: newAddress.first_name,
        last_name: newAddress.last_name,
        company: newAddress.company || null,
        address: newAddress.address,
        city: newAddress.city,
        province: newAddress.province || null,
        country: newAddress.country,
        postal_code: newAddress.postal_code,
        phone: newAddress.phone || null,
        is_default: newAddress.is_default,
      };

      await addressAPI.create(addressData);
      setMessage({ type: "success", text: "Address created successfully!" });
      setShowAddForm(false);
      resetNewAddressForm();
      await fetchAddresses();
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to create address",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAddress = async (e) => {
    e.preventDefault();
    if (!editingId) return;

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const addressData = {
        first_name: editAddress.first_name,
        last_name: editAddress.last_name,
        company: editAddress.company || null,
        address: editAddress.address,
        city: editAddress.city,
        province: editAddress.province || null,
        country: editAddress.country,
        postal_code: editAddress.postal_code,
        phone: editAddress.phone || null,
        is_default: editAddress.is_default,
      };

      await addressAPI.update(editingId, addressData);
      setMessage({ type: "success", text: "Address updated successfully!" });
      setEditingId(null);
      resetEditAddressForm();
      await fetchAddresses();
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to update address",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!confirm("Are you sure you want to delete this address?")) return;

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await addressAPI.delete(id);
      setMessage({ type: "success", text: "Address deleted successfully!" });
      await fetchAddresses();
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to delete address",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefault = async (id) => {
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await addressAPI.setDefault(id);
      setMessage({ type: "success", text: "Default address updated!" });
      await fetchAddresses();
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to set default address",
      });
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (address) => {
    setEditingId(address.id);
    setEditAddress({
      first_name: address.first_name || "",
      last_name: address.last_name || "",
      company: address.company || "",
      address: address.address || "",
      city: address.city || "",
      province: address.province || "",
      country: address.country || "",
      postal_code: address.postal_code || "",
      phone: address.phone || "",
      is_default: address.is_default || false,
    });
    setShowAddForm(false);
  };

  const cancelEdit = () => {
    setEditingId(null);
    resetEditAddressForm();
  };

  const resetNewAddressForm = () => {
    setNewAddress({
      first_name: "",
      last_name: "",
      company: "",
      address: "",
      city: "",
      province: "",
      country: "",
      postal_code: "",
      phone: "",
      is_default: false,
    });
  };

  const resetEditAddressForm = () => {
    setEditAddress({
      first_name: "",
      last_name: "",
      company: "",
      address: "",
      city: "",
      province: "",
      country: "",
      postal_code: "",
      phone: "",
      is_default: false,
    });
  };

  const defaultAddress = addresses.find((addr) => addr.is_default);
  const otherAddresses = addresses.filter((addr) => !addr.is_default);

  return (
    <div className="my-account-content account-address">
      <div className="text-center widget-inner-address">
        {/* Message Display */}
        {message.text && (
          <div
            className={`alert ${
              message.type === "success" ? "alert-success" : "alert-danger"
            } mb_20`}
            role="alert"
          >
            {message.text}
          </div>
        )}

        {/* Add New Address Button */}
        <button
          className="tf-btn btn-fill animate-hover-btn btn-address mb_20"
          onClick={() => {
            setShowAddForm(true);
            setEditingId(null);
            resetNewAddressForm();
          }}
          disabled={loading}
        >
          Add a new address
        </button>

        {/* Add Address Form */}
        <form
          className="show-form-address wd-form-address"
          id="formnewAddress"
          onSubmit={handleCreateAddress}
          style={
            showAddForm && !editingId
              ? { display: "block" }
              : { display: "none" }
          }
        >
          <div className="title">Add a new address</div>
          <div className="box-field grid-2-lg">
            <div className="tf-field style-1">
              <input
                className="tf-field-input tf-input"
                placeholder=" "
                type="text"
                id="firstname"
                value={newAddress.first_name}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, first_name: e.target.value })
                }
                required
              />
              <label
                className="tf-field-label fw-4 text_black-2"
                htmlFor="firstname"
              >
                First name
              </label>
            </div>
            <div className="tf-field style-1">
              <input
                className="tf-field-input tf-input"
                placeholder=" "
                type="text"
                id="lastname"
                value={newAddress.last_name}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, last_name: e.target.value })
                }
                required
              />
              <label
                className="tf-field-label fw-4 text_black-2"
                htmlFor="lastname"
              >
                Last name
              </label>
            </div>
          </div>
          <div className="box-field">
            <div className="tf-field style-1">
              <input
                className="tf-field-input tf-input"
                placeholder=" "
                type="text"
                id="company"
                value={newAddress.company}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, company: e.target.value })
                }
              />
              <label
                className="tf-field-label fw-4 text_black-2"
                htmlFor="company"
              >
                Company
              </label>
            </div>
          </div>
          <div className="box-field">
            <div className="tf-field style-1">
              <input
                className="tf-field-input tf-input"
                placeholder=" "
                type="text"
                id="address"
                value={newAddress.address}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, address: e.target.value })
                }
                required
              />
              <label
                className="tf-field-label fw-4 text_black-2"
                htmlFor="address"
              >
                Address
              </label>
            </div>
          </div>
          <div className="box-field">
            <div className="tf-field style-1">
              <input
                className="tf-field-input tf-input"
                placeholder=" "
                type="text"
                id="city"
                value={newAddress.city}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, city: e.target.value })
                }
                required
              />
              <label
                className="tf-field-label fw-4 text_black-2"
                htmlFor="city"
              >
                City
              </label>
            </div>
          </div>
          <div className="box-field">
            <label
              htmlFor="country"
              className="mb_10 fw-4 text-start d-block text_black-2"
            >
              Country/Region
            </label>
            <div className="select-custom">
              <select
                className="tf-select w-100"
                id="country"
                value={newAddress.country}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, country: e.target.value })
                }
                required
              >
                {renderCountryOptions()}
              </select>
            </div>
          </div>
          <div className="box-field">
            <div className="tf-field style-1">
              <input
                className="tf-field-input tf-input"
                placeholder=" "
                type="text"
                id="province"
                value={newAddress.province}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, province: e.target.value })
                }
              />
              <label
                className="tf-field-label fw-4 text_black-2"
                htmlFor="province"
              >
                Province
              </label>
            </div>
          </div>
          <div className="box-field">
            <div className="tf-field style-1">
              <input
                className="tf-field-input tf-input"
                placeholder=" "
                type="text"
                id="AddressZipNew"
                value={newAddress.postal_code}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, postal_code: e.target.value })
                }
                required
              />
              <label
                className="tf-field-label fw-4 text_black-2"
                htmlFor="AddressZipNew"
              >
                Postal/ZIP code
              </label>
            </div>
          </div>
          <div className="box-field">
            <div className="tf-field style-1">
              <input
                className="tf-field-input tf-input"
                placeholder=" "
                type="text"
                id="phone"
                value={newAddress.phone}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, phone: e.target.value })
                }
              />
              <label
                className="tf-field-label fw-4 text_black-2"
                htmlFor="phone"
              >
                Phone
              </label>
            </div>
          </div>
          <div className="box-field text-start">
            <div className="box-checkbox fieldset-radio d-flex align-items-center gap-8">
              <input
                type="checkbox"
                id="check-new-address"
                className="tf-check"
                checked={newAddress.is_default}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, is_default: e.target.checked })
                }
              />
              <label htmlFor="check-new-address" className="text_black-2 fw-4">
                Set as default address.
              </label>
            </div>
          </div>
          <div className="d-flex align-items-center justify-content-center gap-20">
            <button
              type="submit"
              className="tf-btn btn-fill animate-hover-btn"
              disabled={loading}
            >
              {loading ? "Adding..." : "Add address"}
            </button>
            <span
              className="tf-btn btn-fill animate-hover-btn btn-hide-address"
              onClick={() => {
                setShowAddForm(false);
                resetNewAddressForm();
              }}
              style={{ cursor: "pointer" }}
            >
              Cancel
            </span>
          </div>
        </form>

        {/* Loading State */}
        {loading && addresses.length === 0 && (
          <div className="text-center mb_20">Loading addresses...</div>
        )}

        {/* Default Address Display */}
        {defaultAddress && (
          <div className="mb_30">
            <h6 className="mb_20">Default</h6>
            <p>
              {defaultAddress.first_name} {defaultAddress.last_name}
            </p>
            {defaultAddress.company && <p>{defaultAddress.company}</p>}
            <p>{defaultAddress.address}</p>
            <p>
              {defaultAddress.city}
              {defaultAddress.province && `, ${defaultAddress.province}`}
            </p>
            <p>{defaultAddress.country}</p>
            <p>{defaultAddress.postal_code}</p>
            {defaultAddress.phone && (
              <p className="mb_10">{defaultAddress.phone}</p>
            )}
            <div className="d-flex gap-10 justify-content-center">
              <button
                className="tf-btn btn-fill animate-hover-btn justify-content-center btn-edit-address"
                onClick={() => startEdit(defaultAddress)}
                disabled={loading}
              >
                <span>Edit</span>
              </button>
              <button
                className="tf-btn btn-outline animate-hover-btn justify-content-center"
                onClick={() => handleDeleteAddress(defaultAddress.id)}
                disabled={loading}
              >
                <span>Delete</span>
              </button>
            </div>
          </div>
        )}

        {/* Other Addresses Display */}
        {otherAddresses.map((address) => (
          <div key={address.id} className="mb_30">
            <h6 className="mb_20">
              {address.first_name} {address.last_name}
            </h6>
            {address.company && <p>{address.company}</p>}
            <p>{address.address}</p>
            <p>
              {address.city}
              {address.province && `, ${address.province}`}
            </p>
            <p>{address.country}</p>
            <p>{address.postal_code}</p>
            {address.phone && <p className="mb_10">{address.phone}</p>}
            <div className="d-flex gap-10 justify-content-center">
              <button
                className="tf-btn btn-fill animate-hover-btn justify-content-center btn-edit-address"
                onClick={() => startEdit(address)}
                disabled={loading}
              >
                <span>Edit</span>
              </button>
              <button
                className="tf-btn btn-outline animate-hover-btn justify-content-center"
                onClick={() => handleDeleteAddress(address.id)}
                disabled={loading}
              >
                <span>Delete</span>
              </button>
              <button
                className="tf-btn btn-outline animate-hover-btn justify-content-center"
                onClick={() => handleSetDefault(address.id)}
                disabled={loading}
              >
                <span>Set as Default</span>
              </button>
            </div>
          </div>
        ))}

        {/* No Addresses Message */}
        {!loading && addresses.length === 0 && (
          <div className="text-center mb_20">
            <p>No addresses found. Add your first address above.</p>
          </div>
        )}

        {/* Edit Address Form */}
        {editingId && (
          <form
            className="edit-form-address wd-form-address"
            id="formeditAddress"
            onSubmit={handleUpdateAddress}
            style={{ display: "block" }}
          >
            <div className="title">Edit address</div>
            <div className="box-field grid-2-lg">
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="text"
                  id="firstnameEdit"
                  value={editAddress.first_name}
                  onChange={(e) =>
                    setEditAddress({
                      ...editAddress,
                      first_name: e.target.value,
                    })
                  }
                  required
                />
                <label
                  className="tf-field-label fw-4 text_black-2"
                  htmlFor="firstnameEdit"
                >
                  First name
                </label>
              </div>
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="text"
                  id="lastnameEdit"
                  value={editAddress.last_name}
                  onChange={(e) =>
                    setEditAddress({
                      ...editAddress,
                      last_name: e.target.value,
                    })
                  }
                  required
                />
                <label
                  className="tf-field-label fw-4 text_black-2"
                  htmlFor="lastnameEdit"
                >
                  Last name
                </label>
              </div>
            </div>
            <div className="box-field">
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="text"
                  id="companyEdit"
                  value={editAddress.company}
                  onChange={(e) =>
                    setEditAddress({ ...editAddress, company: e.target.value })
                  }
                />
                <label
                  className="tf-field-label fw-4 text_black-2"
                  htmlFor="companyEdit"
                >
                  Company
                </label>
              </div>
            </div>
            <div className="box-field">
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="text"
                  id="addressEdit"
                  value={editAddress.address}
                  onChange={(e) =>
                    setEditAddress({ ...editAddress, address: e.target.value })
                  }
                  required
                />
                <label
                  className="tf-field-label fw-4 text_black-2"
                  htmlFor="addressEdit"
                >
                  Address
                </label>
              </div>
            </div>
            <div className="box-field">
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="text"
                  id="cityEdit"
                  value={editAddress.city}
                  onChange={(e) =>
                    setEditAddress({ ...editAddress, city: e.target.value })
                  }
                  required
                />
                <label
                  className="tf-field-label fw-4 text_black-2"
                  htmlFor="cityEdit"
                >
                  City
                </label>
              </div>
            </div>
            <div className="box-field">
              <label
                htmlFor="countryEdit"
                className="mb_10 fw-4 text-start d-block text_black-2"
              >
                Country/Region
              </label>
              <div className="select-custom">
                <select
                  className="tf-select w-100"
                  id="countryEdit"
                  value={editAddress.country}
                  onChange={(e) =>
                    setEditAddress({ ...editAddress, country: e.target.value })
                  }
                  required
                >
                  {renderCountryOptions()}
                </select>
              </div>
            </div>
            <div className="box-field">
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="text"
                  id="provinceEdit"
                  value={editAddress.province}
                  onChange={(e) =>
                    setEditAddress({ ...editAddress, province: e.target.value })
                  }
                />
                <label
                  className="tf-field-label fw-4 text_black-2"
                  htmlFor="provinceEdit"
                >
                  Province
                </label>
              </div>
            </div>
            <div className="box-field">
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="text"
                  id="AddressZipEdit"
                  value={editAddress.postal_code}
                  onChange={(e) =>
                    setEditAddress({
                      ...editAddress,
                      postal_code: e.target.value,
                    })
                  }
                  required
                />
                <label
                  className="tf-field-label fw-4 text_black-2"
                  htmlFor="AddressZipEdit"
                >
                  Postal/ZIP code
                </label>
              </div>
            </div>
            <div className="box-field">
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="text"
                  id="phoneEdit"
                  value={editAddress.phone}
                  onChange={(e) =>
                    setEditAddress({ ...editAddress, phone: e.target.value })
                  }
                />
                <label
                  className="tf-field-label fw-4 text_black-2"
                  htmlFor="phoneEdit"
                >
                  Phone
                </label>
              </div>
            </div>
            <div className="box-field text-start">
              <div className="box-checkbox fieldset-radio d-flex align-items-center gap-8">
                <input
                  type="checkbox"
                  id="check-edit-address"
                  className="tf-check"
                  checked={editAddress.is_default}
                  onChange={(e) =>
                    setEditAddress({
                      ...editAddress,
                      is_default: e.target.checked,
                    })
                  }
                />
                <label
                  htmlFor="check-edit-address"
                  className="text_black-2 fw-4"
                >
                  Set as default address.
                </label>
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-center gap-20">
              <button
                type="submit"
                className="tf-btn btn-fill animate-hover-btn"
                disabled={loading}
              >
                {loading ? "Updating..." : "Update address"}
              </button>
              <span
                className="tf-btn btn-fill animate-hover-btn btn-hide-edit-address"
                onClick={cancelEdit}
                style={{ cursor: "pointer" }}
              >
                Cancel
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
