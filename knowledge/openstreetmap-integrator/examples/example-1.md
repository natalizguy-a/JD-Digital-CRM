# Example mapping

{tags: {name, "addr:housenumber", "addr:street", "addr:city", website, phone}} → lead {organization: name, address: "<number> <street>", city: addr:city or the searched town, website, phone, source: "OpenStreetMap", osm_id: "node/123"}.
— Joshua, Overpass
