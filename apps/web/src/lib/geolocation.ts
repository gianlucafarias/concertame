export interface UserCoordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

interface ReverseGeocodeAddress {
  road?: string;
  pedestrian?: string;
  suburb?: string;
  neighbourhood?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  state?: string;
  house_number?: string;
}

interface ReverseGeocodeResponse {
  display_name?: string;
  address?: ReverseGeocodeAddress;
}

export const getCurrentBrowserPosition = (): Promise<UserCoordinates> =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  });

export const toLatLngTuple = (coordinates: UserCoordinates): [number, number] => [
  coordinates.latitude,
  coordinates.longitude,
];

export const formatCoordinatesLabel = (coordinates: UserCoordinates): string =>
  `${coordinates.latitude.toFixed(5)}, ${coordinates.longitude.toFixed(5)}`;

export const reverseGeocodeCoordinates = async (coordinates: UserCoordinates): Promise<string> => {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("lat", String(coordinates.latitude));
  url.searchParams.set("lon", String(coordinates.longitude));
  url.searchParams.set("zoom", "18");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", "es");

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Reverse geocoding failed");
  }

  const payload = (await response.json()) as ReverseGeocodeResponse;
  const address = payload.address;

  const streetName = address?.road ?? address?.pedestrian;
  const streetLabel = streetName
    ? [streetName, address?.house_number].filter(Boolean).join(" ")
    : undefined;
  const areaLabel = address?.neighbourhood ?? address?.suburb ?? address?.city_district;
  const cityLabel = address?.city ?? address?.town ?? address?.village ?? address?.municipality ?? address?.state;
  const label = [streetLabel, areaLabel ?? cityLabel].filter(Boolean).join(", ");

  if (label) {
    return label;
  }

  if (payload.display_name) {
    return payload.display_name.split(",").slice(0, 2).join(",").trim();
  }

  throw new Error("Reverse geocoding returned no label");
};
