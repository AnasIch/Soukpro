package ma.soukpro.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/** Reusable delivery address embeddable (merchant default + order snapshot). */
@Embeddable
public class DeliveryInfo {

    @Column(name = "delivery_address", length = 160)
    private String address;

    @Column(name = "delivery_city", length = 100)
    private String city;

    @Column(name = "delivery_phone", length = 30)
    private String phone;

    protected DeliveryInfo() {}

    public DeliveryInfo(String address, String city, String phone) {
        this.address = address;
        this.city = city;
        this.phone = phone;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }
}
