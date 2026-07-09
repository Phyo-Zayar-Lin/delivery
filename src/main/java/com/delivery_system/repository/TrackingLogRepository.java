package com.delivery_system.repository;

import com.delivery_system.model.TrackingLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TrackingLogRepository extends JpaRepository<TrackingLog, Long> {

    List<TrackingLog> findByParcelIdOrderByTimestampAsc(Long parcelId);

    List<TrackingLog> findByParcelIdOrderByTimestampDesc(Long parcelId);

    void deleteByParcelId(Long parcelId);
}
