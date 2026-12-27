package com.cardiocare.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import com.cardiocare.domain.PredictionInput;

@Entity
@Table(name = "predictions")
public class Prediction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private Integer age;
    @Column(nullable = false, length = 20)
    private String gender;
    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal height;
    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal weight;
    @Column(name = "ap_hi", nullable = false)
    private Integer apHi;
    @Column(name = "ap_lo", nullable = false)
    private Integer apLo;
    @Column(nullable = false, length = 30)
    private String cholesterol;
    @Column(nullable = false, length = 30)
    private String gluc;
    @Column(nullable = false, length = 10)
    private String smoke;
    @Column(nullable = false, length = 10)
    private String alco;
    @Column(nullable = false, length = 10)
    private String active;
    @Column(name = "predicted_class", nullable = false)
    private Integer predictedClass;
    @Column(name = "model_version", nullable = false, length = 100)
    private String modelVersion;
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Prediction() { }

    public Prediction(User user, PredictionInput values, Integer predictedClass, String modelVersion) {
        this.user = user;
        this.age = values.age();
        this.gender = values.gender();
        this.height = values.height();
        this.weight = values.weight();
        this.apHi = values.apHi();
        this.apLo = values.apLo();
        this.cholesterol = values.cholesterol();
        this.gluc = values.gluc();
        this.smoke = values.smoke();
        this.alco = values.alco();
        this.active = values.active();
        this.predictedClass = predictedClass;
        this.modelVersion = modelVersion;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Integer getAge() { return age; }
    public String getGender() { return gender; }
    public BigDecimal getHeight() { return height; }
    public BigDecimal getWeight() { return weight; }
    public Integer getApHi() { return apHi; }
    public Integer getApLo() { return apLo; }
    public String getCholesterol() { return cholesterol; }
    public String getGluc() { return gluc; }
    public String getSmoke() { return smoke; }
    public String getAlco() { return alco; }
    public String getActive() { return active; }
    public Integer getPredictedClass() { return predictedClass; }
    public String getModelVersion() { return modelVersion; }
    public Instant getCreatedAt() { return createdAt; }
}
